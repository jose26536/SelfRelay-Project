'use client';
import { useSearchParams } from 'next/navigation';
import { billingRecoveryCopy } from '@/lib/noro-data/billing-recovery-copy';
import { isPaidPlanId, PLANS } from '@/lib/noro-data/plans';

/** Shown on Billing when a visitor arrives with a chosen plan, or comes back from a canceled Checkout. */
export function TrialRecoveryNotice() {
  const params = useSearchParams();
  const chosen = params?.get('plan') ?? null;
  const plan = isPaidPlanId(chosen) ? PLANS[chosen] : null;
  const canceled = params?.get('billing') === 'cancel';
  if (!plan && !canceled) return null;
  return (
    <aside className="n-notice n-notice--brand block" aria-label="Selected plan">
      {plan ? <p className="font-semibold">Selected plan: {plan.name} · ${plan.monthlyUsd}/month</p> : null}
      {canceled ? <p role="status" className="mt-2 text-sm">{billingRecoveryCopy('cancel')}</p> : null}
      <a href="#plans" className="n-link mt-2 inline-block">{canceled ? 'Back to plans' : 'Review plans'} →</a>
      <p className="mt-2 text-xs text-[var(--fg-3)]">Card acceptance depends on the payment network and issuer. If Stripe reports transaction_not_allowed, ask your bank about recurring payments or use another card. Returning to this page does not start a plan.</p>
    </aside>
  );
}
