/** Customer-facing recovery copy never interprets a redirect as payment success. */
export function billingRecoveryCopy(code: string | null) {
  if (code === 'cancel') return 'Checkout was not completed and you were not charged. Your account remains signed in and stays on its current plan; a paid plan starts only after Stripe confirms the subscription.';
  if (code === 'transaction_not_allowed') return 'Stripe reported transaction_not_allowed. Ask your bank whether this card permits this recurring subscription setup, or use another eligible card. SelfRelay cannot override an issuer restriction. No plan is activated by a declined card.';
  if (code === 'subscription_confirmation_pending') return 'Stripe confirmation is pending. Retry confirmation instead of creating another subscription.';
  if (code === 'checkout_reconciliation_required' || code === 'checkout_recovery_unavailable') return 'This Checkout needs reconciliation before another subscription can be created. Your account is preserved; contact support if retry remains unavailable.';
  if (code === 'trial_already_used') return 'This product trial has already been used. Manage your existing subscription below.';
  if (code === 'billing_subscription_exists') return 'An existing subscription or Checkout is already associated with this product. Resume it or manage your subscription.';
  if (code === 'plan_change_requires_cancel') return 'You already have a paid plan. To switch, cancel it in Manage billing, then choose the new plan when the current period ends.';
  if (code === 'plan_price_unconfigured') return 'Paid plans are not open for checkout yet. Email contact@selfrelay.com and we will set you up. Your Free plan keeps working.';
  if (code === 'legacy_plan_retired') return 'Per-product subscriptions are no longer sold. Choose a plan below; one plan covers every product.';
  if (code === 'billing_binding_mismatch') return 'A checkout for another plan is still open. Wait a minute and try again, or contact support.';
  return 'Billing is temporarily unavailable. Your account is preserved. Please retry shortly.';
}
