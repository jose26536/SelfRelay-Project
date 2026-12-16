"use client";

import Link from "next/link";
import { Sparkles } from "lucide-react";
import { LAUNCH_OFFERS } from "@/lib/noro-data/launch-offers";
import { PLANS, planAllowance } from "@/lib/noro-data/plans";
import { useNoroSessionOptional } from "./session";
import { PlanGrid } from "./PlanGrid";

/**
 * Plan bar at the top of a product. Free accounts see their monthly allowance and the
 * upgrade path; the API, which opens from Growth, says so. Paid plans see nothing.
 */
export function LaunchOffer({ product, className = "" }: { product: keyof typeof LAUNCH_OFFERS; className?: string }) {
  const session = useNoroSessionOptional();
  const usage = session?.snap?.launchUsage?.[product];
  // Paid plan or an earlier per-product subscription: the usage strip covers it.
  if (usage && usage.plan !== "free") return null;
  const locked = planAllowance("free", product) === 0;
  const p = LAUNCH_OFFERS[product];
  const unit = usage?.unit ?? (product === "intelligence" ? "asks" : product === "leads" ? "qualified companies" : "checks");
  const title = locked
    ? `The API is included from the Growth plan`
    : `Free plan · ${planAllowance("free", product)} ${unit} a month · No card needed`;
  const body = locked
    ? `Growth is $${PLANS.growth.monthlyUsd}/month for ${PLANS.growth.checks.toLocaleString("en-US")} checks, shared between Verify and the API. The docs list every endpoint and response.`
    : product === "verify"
      ? `Need more? Starter is $${PLANS.starter.monthlyUsd}/month for ${PLANS.starter.checks} checks; Growth adds the API.`
      : `Need more? Every paid plan, from $${PLANS.starter.monthlyUsd}/month, includes ${planAllowance("starter", product)} ${unit} a month.`;
  return (
    <section className={`mb-6 flex flex-wrap items-center gap-x-5 gap-y-3 rounded-xl border border-[var(--line-1)] bg-[var(--ink-2)] px-4 py-3 sm:px-5 ${className}`} aria-label={`${p.name} plan`}>
      <span className="hidden h-8 w-8 flex-none place-items-center rounded-lg border border-[var(--line-2)] text-[var(--fg-2)] sm:grid">
        <Sparkles className="h-4 w-4" />
      </span>
      <div className="min-w-[220px] flex-1">
        <p className="text-[14px] font-medium text-[var(--fg-1)]">{title}</p>
        <p className="mt-0.5 text-[13px] text-[var(--fg-3)]">{body}</p>
      </div>
      <Link href={locked ? "/data/billing?plan=growth#plans" : "/data/billing#plans"} className="n-btn n-btn--secondary n-btn--sm">
        {locked ? "Get Growth" : "See plans"}
      </Link>
    </section>
  );
}

export function LaunchPricing() {
  return (
    <section id="pricing" className="py-10">
      <h2 className="n-h2">Start free. Upgrade when you need more.</h2>
      <p className="n-body mt-3 max-w-2xl">Every account includes {PLANS.free.checks} checks a month with no card. Paid plans are billed monthly and can be canceled any time.</p>
      <div className="mt-8"><PlanGrid /></div>
    </section>
  );
}
