import assert from "node:assert/strict";
import { test } from "node:test";
import type Stripe from "stripe";
import { getStore, resetStore } from "./store";
import { applyBillingObservation, bindCheckout, createBillingContract, getBillingContract, resetBillingMemory } from "./billing-repository";
import { consumeLaunchQuota, launchQuotaContext, launchUsage } from "./launch-quota";
import { createPlanCheckout, planBillingSnapshot } from "./billing";
import { freeMonth, nextFreeReset, PLANS, planAllowance, planContractId, planIdFromContract, type PaidPlanId } from "./plans";
import { entitleTestAccount } from "./test-helpers/launch-entitlement";

// LOCAL MEMORY + STRIPE FIXTURES ONLY. Never a real card, customer or charge.

/** Grant a paid plan the way a verified Stripe invoice would. */
async function grantPlan(accountId: string, plan: PaidPlanId, suffix = plan) {
  const contract = await createBillingContract({ accountId, mode: "test", product: "plan", plan: planContractId(plan), amountCents: PLANS[plan].monthlyUsd * 100, credits: 0 });
  await bindCheckout(contract.id, `cs_${suffix}`, `price_${suffix}`, `prod_${suffix}`);
  const start = Math.floor(Date.now() / 1000) - 30;
  const event = { eventId: `evt_${suffix}`, eventType: "invoice.paid", created: start, mode: "test" as const, accountId, contractId: contract.id, sessionId: `cs_${suffix}`, customerId: `cus_${suffix}`, subscriptionId: `sub_${suffix}`, status: "active", paymentId: `in_${suffix}`, periodStart: start, periodEnd: start + 2592000, amountCents: contract.amountCents };
  assert.equal((await applyBillingObservation(event)).outcome, "granted");
  return { contract, event, start };
}

test("plan catalog matches the approved prices and keeps the API above Starter", () => {
  assert.deepEqual(Object.values(PLANS).map((p) => [p.id, p.monthlyUsd, p.checks, p.api]), [
    ["free", 0, 25, false], ["starter", 49, 250, false], ["growth", 199, 2000, true], ["business", 499, 7500, true],
  ]);
  assert.equal(planAllowance("free", "api"), 0);
  assert.equal(planAllowance("starter", "api"), 0);
  assert.equal(planAllowance("growth", "api"), 2000);
  assert.equal(planIdFromContract("plan_growth"), "growth");
  for (const bad of ["plan_free", "launch_trial", "growth", "plan_enterprise"]) assert.equal(planIdFromContract(bad), null);
  assert.equal(freeMonth(new Date("2026-12-31T23:59:59Z")), "2026-12");
  assert.equal(nextFreeReset(new Date("2026-12-31T23:59:59Z")), "2027-01-01T00:00:00.000Z");
});

test("every new account gets the Free allowance with no card and cannot overspend it", async () => {
  resetStore(); resetBillingMemory();
  const store = getStore();
  const account = await store.createAccount("free-plan@example.com");
  const usage = await launchUsage(store, account.id, "verify");
  assert.deepEqual({ ...usage, resetsAt: null }, { used: 0, limit: 25, remaining: 25, period: "free", unit: "checks", plan: "free", resetsAt: null });
  const results = await Promise.all(Array.from({ length: 40 }, () => consumeLaunchQuota(store, account.id, "verify")));
  assert.equal(results.filter(Boolean).length, 25);
  assert.equal((await launchUsage(store, account.id, "verify")).remaining, 0);
  // The API stays closed on Free; Leads and Intelligence have their own small meters.
  assert.equal(await consumeLaunchQuota(store, account.id, "api"), false);
  assert.equal((await launchUsage(store, account.id, "intelligence")).limit, 5);
  assert.equal((await launchUsage(store, account.id, "leads")).limit, 10);
  // Allowances are per account and per calendar month.
  const other = await store.createAccount("free-plan-2@example.com");
  assert.equal(await consumeLaunchQuota(store, other.id, "verify"), true);
  assert.match((await launchQuotaContext(account.id, "verify")).bucket, new RegExp(`:${freeMonth()}$`));
});

test("a paid plan shares one checks meter between Verify and the API, renews, and falls back to Free when it lapses", async () => {
  resetStore(); resetBillingMemory();
  const store = getStore();
  const account = await store.createAccount("growth-plan@example.com");
  for (let i = 0; i < 3; i++) await consumeLaunchQuota(store, account.id, "verify");
  const { contract, event, start } = await grantPlan(account.id, "growth");
  const verify = await launchQuotaContext(account.id, "verify"), api = await launchQuotaContext(account.id, "api");
  assert.equal(verify.bucket, api.bucket);
  assert.deepEqual([verify.limit, verify.period, verify.plan], [2000, "month", "growth"]);
  // Free usage does not carry into the paid period.
  assert.equal((await launchUsage(store, account.id, "verify")).used, 0);
  assert.equal(await consumeLaunchQuota(store, account.id, "verify", 1500), true);
  assert.equal(await consumeLaunchQuota(store, account.id, "api", 500), true);
  assert.equal(await consumeLaunchQuota(store, account.id, "api"), false);
  assert.equal((await launchUsage(store, account.id, "intelligence")).limit, 100);
  assert.equal((await planBillingSnapshot(account.id)).status, "ACTIVE");
  // A replayed invoice never resets the allowance; the next period does.
  await applyBillingObservation({ ...event, eventId: "evt_growth_replay" });
  assert.equal((await launchUsage(store, account.id, "verify")).used, 2000);
  await applyBillingObservation({ ...event, eventId: "evt_growth_renew", paymentId: "in_growth_2", periodStart: start + 2592000, periodEnd: start + 5184000 });
  assert.equal((await launchUsage(store, account.id, "verify")).used, 0);
  // Failed payment: back to Free, and the snapshot says why.
  await applyBillingObservation({ ...event, eventId: "evt_growth_past_due", created: start + 10, paymentId: undefined, status: "past_due" });
  assert.equal((await launchUsage(store, account.id, "verify")).plan, "free");
  assert.equal((await planBillingSnapshot(account.id)).status, "PAST_DUE");
  assert.equal(await consumeLaunchQuota(store, account.id, "api"), false);
  // No payment, no revenue record for a plan beyond the invoices Stripe confirmed.
  assert.equal((await getBillingContract(contract.id))?.suspended, true);
});

test("a paid plan takes over from an earlier per-product subscription", async () => {
  resetStore(); resetBillingMemory();
  const store = getStore();
  const account = await store.createAccount("legacy-then-plan@example.com");
  await entitleTestAccount(store, account.id, "verify");
  assert.equal((await launchUsage(store, account.id, "verify")).plan, "legacy");
  await grantPlan(account.id, "starter");
  const usage = await launchUsage(store, account.id, "verify");
  assert.deepEqual([usage.plan, usage.limit], ["starter", 250]);
  assert.equal((await launchUsage(store, account.id, "api")).limit, 0);
});

function stripeFixture(accountId: string, opts: { livemode: boolean; amount?: number }) {
  const created: Stripe.Checkout.SessionCreateParams[] = [];
  const expired: string[] = [];
  const sessions = new Map<string, Record<string, unknown>>();
  const client = {
    prices: { retrieve: async (id: string) => ({ id, product: `prod_for_${id}`, active: true, livemode: opts.livemode, currency: "usd", unit_amount: opts.amount ?? 19900, type: "recurring", recurring: { interval: "month", interval_count: 1, usage_type: "licensed" } }) },
    customers: { create: async () => ({ id: "cus_plan" }), retrieve: async () => ({ id: "cus_plan", livemode: opts.livemode, metadata: { noro_account_id: accountId } }) },
    checkout: { sessions: {
      create: async (params: Stripe.Checkout.SessionCreateParams) => {
        created.push(params);
        const line = params.line_items![0];
        const id = `cs_plan_${created.length}`;
        const price = { id: line.price ?? `price_inline_${created.length}`, product: line.price ? `prod_for_${line.price}` : `prod_inline_${created.length}`, unit_amount: line.price ? opts.amount ?? 19900 : line.price_data!.unit_amount, currency: "usd", recurring: { interval: "month", interval_count: 1 } };
        const session = { id, object: "checkout.session", status: "open", subscription: null, url: `https://checkout.stripe.com/${id}`, livemode: opts.livemode, customer: params.customer, client_reference_id: params.client_reference_id, metadata: params.metadata, mode: params.mode, payment_method_collection: params.payment_method_collection, line_items: { data: [{ quantity: 1, price }] } };
        sessions.set(id, session);
        return session;
      },
      retrieve: async (id: string) => sessions.get(id),
      expire: async (id: string) => { expired.push(id); const s = { ...sessions.get(id)!, status: "expired" }; sessions.set(id, s); return s; },
    } },
  } as unknown as Stripe;
  return { client, created, expired };
}

test("plan checkout is a monthly subscription with no trial, charged from day one", async () => {
  resetStore(); resetBillingMemory();
  process.env.STRIPE_SECRET_KEY = "sk_test_local_fixture";
  delete process.env.STRIPE_PLAN_GROWTH_PRICE_ID;
  const account = await getStore().createAccount("checkout-plan@example.com");
  const f = stripeFixture(account.id, { livemode: false });
  const result = await createPlanCheckout({ accountId: account.id, origin: "https://selfrelay.com", planId: "growth", returnTo: "/data/api?tab=keys" }, f.client);
  assert.equal(result.ok, true);
  const params = f.created[0];
  assert.equal(params.mode, "subscription");
  assert.equal(params.payment_method_collection, "always");
  assert.equal(params.subscription_data?.trial_period_days, undefined);
  assert.equal(params.metadata?.noro_product, "plan");
  assert.equal(params.line_items?.[0].price_data?.unit_amount, 19900);
  assert.equal(params.line_items?.[0].price_data?.recurring?.interval, "month");
  assert.match(params.success_url!, /plan=growth&returnTo=%2Fdata%2Fapi%3Ftab%3Dkeys/);
  assert.match(params.custom_text?.submit?.message ?? "", /\$199 every month, starting today/);
  // Asking again resumes the same open Checkout instead of opening a second one.
  await createPlanCheckout({ accountId: account.id, origin: "https://selfrelay.com", planId: "growth" }, f.client);
  assert.equal(f.created.length, 1);
  // Changing their mind to Starter retires the abandoned Growth Checkout first.
  const starter = await createPlanCheckout({ accountId: account.id, origin: "https://selfrelay.com", planId: "starter" }, f.client);
  assert.equal(starter.ok, true);
  assert.deepEqual(f.expired, ["cs_plan_1"]);
  assert.equal(f.created[1].line_items?.[0].price_data?.unit_amount, 4900);
});

test("live plan checkout needs an operator-created price with the exact amount", async () => {
  resetStore(); resetBillingMemory();
  Object.assign(process.env, { STRIPE_SECRET_KEY: "sk_live_local_mock", NORO_STRIPE_LIVE_CHECKOUT_ENABLED: "true", STRIPE_LIVE_WEBHOOK_SECRET: "whsec_live_mock" });
  delete process.env.STRIPE_PLAN_GROWTH_PRICE_ID;
  const account = await getStore().createAccount("live-plan@example.com");
  const wrong = stripeFixture(account.id, { livemode: true, amount: 3900 });
  const missing = await createPlanCheckout({ accountId: account.id, origin: "https://selfrelay.com", planId: "growth" }, wrong.client);
  assert.equal(!missing.ok && missing.code, "plan_price_unconfigured");
  process.env.STRIPE_PLAN_GROWTH_PRICE_ID = "price_growth_live";
  const mismatch = await createPlanCheckout({ accountId: account.id, origin: "https://selfrelay.com", planId: "growth" }, wrong.client);
  assert.equal(!mismatch.ok && mismatch.code, "price_mapping_invalid");
  const right = stripeFixture(account.id, { livemode: true });
  const ok = await createPlanCheckout({ accountId: account.id, origin: "https://selfrelay.com", planId: "growth" }, right.client);
  assert.equal(ok.ok, true);
  assert.equal(right.created[0].line_items?.[0].price, "price_growth_live");
  assert.equal(wrong.created.length, 0);
  delete process.env.STRIPE_PLAN_GROWTH_PRICE_ID;
  delete process.env.NORO_STRIPE_LIVE_CHECKOUT_ENABLED;
  delete process.env.STRIPE_LIVE_WEBHOOK_SECRET;
});

test("an account with a paid plan cannot open a second plan Checkout", async () => {
  resetStore(); resetBillingMemory();
  process.env.STRIPE_SECRET_KEY = "sk_test_local_fixture";
  const account = await getStore().createAccount("one-plan@example.com");
  await grantPlan(account.id, "starter");
  const f = stripeFixture(account.id, { livemode: false });
  const same = await createPlanCheckout({ accountId: account.id, origin: "https://selfrelay.com", planId: "starter", returnTo: "/verify" }, f.client);
  assert.ok(same.ok && "alreadyEntitled" in same && same.alreadyEntitled);
  assert.equal(same.ok && same.url, "https://selfrelay.com/verify");
  const other = await createPlanCheckout({ accountId: account.id, origin: "https://selfrelay.com", planId: "business" }, f.client);
  assert.equal(!other.ok && other.code, "plan_change_requires_cancel");
  assert.equal(f.created.length, 0);
});
