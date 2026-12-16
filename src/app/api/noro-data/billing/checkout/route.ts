import { observeBehavior } from "@/lib/noro-data/behavior-request";
import { isRealLaunchAccount } from "@/lib/noro-data/launch-traffic";
import { isLaunchProduct } from "@/lib/noro-data/launch-catalog";
import { isPaidPlanId, PAID_PLAN_IDS, PLANS, planPriceId } from "@/lib/noro-data/plans";
import { billingOriginAllowed } from "@/lib/noro-data/billing-origin";
import { countLaunchEvent } from "@/lib/noro-data/launch-funnel";
import { NextRequest, NextResponse } from "next/server";
import { readAccountId } from "@/lib/noro-data/console-session";
import {
  billingStatus,
  createPlanCheckout,
  createCreditCheckout,
} from "@/lib/noro-data/billing";
import { getStore } from "@/lib/noro-data/store";

export const runtime = "nodejs";

export async function GET() {
  return NextResponse.json({ ok: true, billing: billingStatus(), free: { monthlyUsd: 0, checks: PLANS.free.checks, card: false }, plans: Object.fromEntries(PAID_PLAN_IDS.map((id) => [id, { monthlyUsd: PLANS[id].monthlyUsd, checks: PLANS[id].checks, api: PLANS[id].api, priceConfigured: Boolean(planPriceId(id)) }])) });
}

export async function POST(request: NextRequest) {
  if (!billingOriginAllowed(request)) return NextResponse.json({ ok: false, code: "origin_denied" }, { status: 403 });
  const accountId = await readAccountId();
  const store = getStore();
  if (!accountId || !(await store.getAccount(accountId))) {
    return NextResponse.json({ ok: false, code: "no_session" }, { status: 401 });
  }
  const body = (await request.json().catch(() => ({}))) as {
    packId?: string;
    planId?: string;
    product?: string;
    productId?: string;
    returnTo?: string;
  };
  if (body.product && body.productId && body.product !== body.productId) return NextResponse.json({ ok: false, code: "unknown_product" }, { status: 400 });
  body.product ??= body.productId;
  // The $39/$59 per-product subscriptions are no longer sold. Existing subscribers keep theirs.
  if (body.product && isLaunchProduct(body.product)) return NextResponse.json({ ok: false, code: "legacy_plan_retired" }, { status: 410 });
  if (body.planId && isPaidPlanId(body.planId)) {
    let result;
    try { result = await createPlanCheckout({ accountId, origin: request.nextUrl.origin, planId: body.planId, returnTo: body.returnTo }); }
    catch (error) { const code = error instanceof Error && ["billing_subscription_exists", "billing_binding_mismatch"].includes(error.message) ? error.message : "checkout_unavailable"; return NextResponse.json({ ok: false, code }, { status: 409 }); }
    if (result.ok && !("alreadyEntitled" in result && result.alreadyEntitled) && billingStatus().mode === "live") {
      await countLaunchEvent("CHECKOUT_STARTS", request.headers.get("x-noro-proof") === "1" || !isRealLaunchAccount((await store.getAccount(accountId))!));
      await observeBehavior(request, "checkout_start", "plan", body.planId, accountId);
    }
    const status = result.ok ? 200 : result.code === "plan_change_requires_cancel" ? 409 : 503;
    return NextResponse.json(result, { status });
  }
  if (body.product || body.planId) return NextResponse.json({ ok: false, code: "unknown_product" }, { status: 400 });
  const result = await createCreditCheckout({
    accountId,
    packId: String(body.packId ?? "pack_10k"),
    origin: request.nextUrl.origin,
  });
  const status =
    result.ok ? 200 : result.code === "stripe_unconfigured" || result.code === "live_key_refused" || result.code === "live_checkout_disabled"
      ? 503
      : 400;
  return NextResponse.json(result, { status });
}
