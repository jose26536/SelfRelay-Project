import { customerReturnPath } from './oauth-return';
import { isLaunchProduct, type LaunchProduct } from './launch-catalog';
import { LAUNCH_OFFERS } from './launch-offers';
import { isPaidPlanId } from './plans';

export function requestedTrialProduct(next: string): LaunchProduct | null {
  const url = new URL(customerReturnPath(next), 'https://www.selfrelay.com');
  const selected = url.searchParams.get('product');
  if (['/data', '/dashboard'].includes(url.pathname) && selected && isLaunchProduct(selected)) return selected;
  if (url.pathname === '/data/billing') return selected && isLaunchProduct(selected) ? selected : null;
  if (/^\/verify(?:\/|$)/.test(url.pathname)) return 'verify';
  const match = url.pathname.match(/^\/data\/(api|leads|intelligence)(?:\/|$)/);
  return match ? match[1] as LaunchProduct : null;
}

export function productReturnPath(product: LaunchProduct, value?: string | null) {
  const next = customerReturnPath(value, LAUNCH_OFFERS[product].href);
  return requestedTrialProduct(next) === product && !next.startsWith('/data/billing') ? next : LAUNCH_OFFERS[product].href;
}

/**
 * Where a customer lands after signing in. Every account starts on the Free plan, so a
 * product link opens the product directly. Only an explicit paid-plan choice
 * (/data/billing?plan=growth) continues into Checkout.
 */
export function postAuthenticationPath(rawNext: string) {
  const next = customerReturnPath(rawNext);
  const url = new URL(next, 'https://www.selfrelay.com');
  if (url.pathname !== '/data/billing') return next;
  if (isPaidPlanId(url.searchParams.get('plan'))) {
    url.searchParams.set('activate', '1');
    return `${url.pathname}?${url.searchParams}${url.hash}`;
  }
  const product = requestedTrialProduct(next);
  return product ? productReturnPath(product, url.searchParams.get('returnTo')) : next;
}
