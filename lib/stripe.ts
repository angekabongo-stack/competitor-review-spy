import Stripe from 'stripe';

/**
 * Preview deployments must not create live charges.
 * Returns a user-facing error when VERCEL_ENV is preview and the secret starts with sk_live_.
 * Other environments, including production, are unchanged.
 */
export function previewLiveCheckoutError(
  vercelEnv: string | undefined = process.env.VERCEL_ENV,
  secretKey: string | undefined = process.env.STRIPE_SECRET_KEY,
): string | null {
  if (vercelEnv !== 'preview') return null;
  if ((secretKey ?? '').startsWith('sk_live_')) {
    return 'Checkout is unavailable on this preview because it is configured with a live Stripe secret key. Set a test-mode secret key (sk_test_) on the Preview environment.';
  }
  return null;
}

let cached: Stripe | null = null;

/** Created on first use so `next build` does not require a Stripe key. */
export function getStripe(): Stripe {
  if (!cached) {
    const key = process.env.STRIPE_SECRET_KEY;
    if (!key) throw new Error('STRIPE_SECRET_KEY must be set');
    cached = new Stripe(key, { apiVersion: '2023-10-16' });
  }
  return cached;
}
