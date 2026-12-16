import Link from "next/link";
import { ArrowRight, Check, Clock } from "lucide-react";
import { ENTERPRISE_PLAN, PAID_PLAN_IDS, PLANS, type PaidPlanId, type PlanId } from "@/lib/noro-data/plans";

const ORDER: PlanId[] = ["free", ...PAID_PLAN_IDS];

/** Link a signed-out visitor follows to start a plan. Sign-in returns them to the same choice. */
export const planHref = (plan: PlanId) =>
  plan === "free" ? "/auth?next=%2Fverify" : `/data/billing?plan=${plan}#plans`;

type Props = {
  /** The account's current plan, when signed in. */
  current?: PlanId;
  /** When given, paid-plan buttons call this instead of linking (Billing page). */
  choose?: (plan: PaidPlanId) => void;
  busy?: boolean;
  /** Paid checkout available in this environment. */
  enabled?: boolean;
  /** Paid plans that cannot be chosen right now, with the reason shown under the button. */
  note?: string;
};

export function PlanGrid({ current, choose, busy = false, enabled = true, note }: Props) {
  return (
    <div>
      <ul className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {ORDER.map((id) => {
          const plan = PLANS[id];
          const featured = id === "growth";
          const isCurrent = current === id;
          const label = isCurrent ? "Current plan" : id === "free" ? "Start free" : `Choose ${plan.name}`;
          const button = `n-btn mt-6 w-full ${featured ? "n-btn--primary" : "n-btn--secondary"}`;
          return (
            <li key={id} className={`n-card relative flex flex-col p-6 ${featured ? "ring-2 ring-[var(--brand-blue)]" : ""}`}>
              {featured ? <span className="n-chip n-chip--mono absolute right-4 top-4 !h-5">Most popular</span> : null}
              <h3 className="text-[16px] font-semibold">{plan.name}</h3>
              <p className="mt-1 min-h-[40px] text-[13px] leading-snug text-[var(--fg-3)]">{plan.audience}</p>
              <p className="mt-4 flex items-baseline gap-1.5">
                <span className="text-[44px] font-semibold tabular-nums tracking-[-0.04em]">${plan.monthlyUsd}</span>
                <span className="text-[13px] text-[var(--fg-3)]">{id === "free" ? "no card" : "/ month"}</span>
              </p>
              <ul className="mt-4 flex-1 space-y-2 border-t border-[var(--line-1)] pt-4 text-[13px] text-[var(--fg-2)]">
                {plan.features.map((f) => (
                  <li key={f} className="flex gap-2"><Check className="mt-0.5 h-3.5 w-3.5 flex-none text-[#15803d]" aria-hidden /> {f}</li>
                ))}
                {plan.soon.map((f) => (
                  <li key={f} className="flex gap-2 text-[var(--fg-4)]"><Clock className="mt-0.5 h-3.5 w-3.5 flex-none" aria-hidden /> <span>{f} <span className="n-mono whitespace-nowrap text-[11px] uppercase tracking-[0.06em]">· Coming soon</span></span></li>
                ))}
              </ul>
              {isCurrent ? (
                <span className="n-btn n-btn--ghost mt-6 w-full" aria-current="true">{label}</span>
              ) : id === "free" ? (
                choose ? null : <Link href={planHref(id)} className={button}>{label}</Link>
              ) : choose ? (
                <button type="button" disabled={!enabled || busy} onClick={() => choose(id as PaidPlanId)} className={button}>{label}</button>
              ) : (
                <Link href={planHref(id)} className={button}>{label}</Link>
              )}
            </li>
          );
        })}
      </ul>
      <div className="n-frame mt-4 flex flex-wrap items-center justify-between gap-4 p-5 sm:p-6">
        <div>
          <p className="text-[16px] font-semibold">{ENTERPRISE_PLAN.name} <span className="font-normal text-[var(--fg-3)]">· from ${ENTERPRISE_PLAN.fromUsd.toLocaleString("en-US")}/month</span></p>
          <p className="mt-1 text-[13px] text-[var(--fg-3)]">{ENTERPRISE_PLAN.audience} {ENTERPRISE_PLAN.features.join(" · ")}.</p>
        </div>
        <a href={ENTERPRISE_PLAN.href} className="n-btn n-btn--secondary">Talk to us <ArrowRight className="h-4 w-4" /></a>
      </div>
      {note ? <p className="n-small mt-4">{note}</p> : null}
    </div>
  );
}
