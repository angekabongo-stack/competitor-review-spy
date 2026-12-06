import Stripe from 'stripe';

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
