/**
 * Account-wide plans (Free, Starter, Growth, Business, Enterprise).
 *
 * One plan covers every product. "Checks" are one monthly meter shared by Verify
 * and the API, so a Growth plan's 2,000 checks can be used in the app, through
 * the API, or both. Leads and Intelligence keep their own small meters.
 *
 * The per-product $39/$59 launch subscriptions (launch-offers.ts) are no longer
 * sold, but accounts that already have one keep it until they cancel.
 */
import type { LaunchProduct } from "./launch-catalog";

export type PlanId = "free" | "starter" | "growth" | "business";
export type PaidPlanId = Exclude<PlanId, "free">;
export type PlanMeter = "checks" | "asks" | "companies";

export const PRODUCT_METER: Record<LaunchProduct, PlanMeter> = {
  verify: "checks",
  api: "checks",
  intelligence: "asks",
  leads: "companies",
};

export const METER_UNIT: Record<PlanMeter, string> = {
  checks: "checks",
  asks: "asks",
  companies: "qualified companies",
};

type Plan = {
  id: PlanId;
  name: string;
  monthlyUsd: number;
  /** Shared Verify + API meter. */
  checks: number;
  /** Whether API keys may spend checks. */
  api: boolean;
  asks: number;
  companies: number;
  audience: string;
  features: readonly string[];
  /** Planned for this plan but not built yet; always shown as "Coming soon". */
  soon: readonly string[];
};

export const PLANS: Record<PlanId, Plan> = {
  free: {
    id: "free", name: "Free", monthlyUsd: 0, checks: 25, api: false, asks: 5, companies: 10,
    audience: "Try SelfRelay with real companies.",
    features: ["25 company checks a month", "Source, date and status on every field", "5 Intelligence asks and 10 qualified leads a month", "No card needed"],
    soon: [],
  },
  starter: {
    id: "starter", name: "Starter", monthlyUsd: 49, checks: 250, api: false, asks: 100, companies: 100,
    audience: "Small teams and accountants.",
    features: ["250 company checks a month", "100 Intelligence asks and 100 qualified leads a month", "Everything in Free"],
    soon: ["Bulk CSV checks (up to 500 rows)", "PDF evidence reports"],
  },
  growth: {
    id: "growth", name: "Growth", monthlyUsd: 199, checks: 2000, api: true, asks: 100, companies: 100,
    audience: "Platforms that onboard businesses.",
    features: ["2,000 company checks a month, in the app or through the API", "API keys and the API playground", "Everything in Starter"],
    soon: ["Monitoring for 500 companies", "Sanctions screening", "Webhooks"],
  },
  business: {
    id: "business", name: "Business", monthlyUsd: 499, checks: 7500, api: true, asks: 100, companies: 100,
    audience: "Growing platforms.",
    features: ["7,500 company checks a month, in the app or through the API", "Priority support", "Everything in Growth"],
    soon: ["Monitoring for 5,000 companies"],
  },
};

export const PAID_PLAN_IDS: readonly PaidPlanId[] = ["starter", "growth", "business"];

export const ENTERPRISE_PLAN = {
  name: "Enterprise",
  fromUsd: 1000,
  audience: "Larger companies.",
  features: ["Custom check volume", "Data agreement", "Invoicing"],
  href: "mailto:contact@selfrelay.com?subject=SelfRelay%20Enterprise",
} as const;

export function isPaidPlanId(value: unknown): value is PaidPlanId {
  return typeof value === "string" && (PAID_PLAN_IDS as readonly string[]).includes(value);
}

/** Billing contracts store paid plans as `plan_<id>`. */
export const planContractId = (plan: PaidPlanId) => `plan_${plan}`;
export function planIdFromContract(plan: string): PaidPlanId | null {
  const id = plan.startsWith("plan_") ? plan.slice(5) : "";
  return isPaidPlanId(id) ? id : null;
}

/** Monthly allowance a plan gives one product. The API is closed below Growth. */
export function planAllowance(plan: PlanId, product: LaunchProduct): number {
  const p = PLANS[plan];
  if (product === "api" && !p.api) return 0;
  return p[PRODUCT_METER[product]];
}

/** Free allowances reset on the first day of each calendar month (UTC). */
export function freeMonth(now = new Date()) {
  return `${now.getUTCFullYear()}-${String(now.getUTCMonth() + 1).padStart(2, "0")}`;
}
export function nextFreeReset(now = new Date()) {
  return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() + 1, 1)).toISOString();
}

/** Stripe price id for a paid plan. Live mode has no fallback: the operator must create and set it. */
export const PLAN_PRICE_ENV: Record<PaidPlanId, string> = {
  starter: "STRIPE_PLAN_STARTER_PRICE_ID",
  growth: "STRIPE_PLAN_GROWTH_PRICE_ID",
  business: "STRIPE_PLAN_BUSINESS_PRICE_ID",
};
export function planPriceId(plan: PaidPlanId, env: NodeJS.ProcessEnv = process.env) {
  return env[PLAN_PRICE_ENV[plan]]?.trim() || null;
}
