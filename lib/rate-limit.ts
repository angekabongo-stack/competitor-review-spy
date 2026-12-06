import type { NextRequest } from 'next/server';

type Bucket = { count: number; reset: number };

const buckets = new Map<string, Bucket>();
const MAX_BUCKETS = 5000;

export function clientIp(req: NextRequest): string {
  const forwarded = req.headers.get('x-forwarded-for');
  if (forwarded) return forwarded.split(',')[0].trim() || 'unknown';
  return req.headers.get('x-real-ip') ?? 'unknown';
}

/**
 * Best-effort limiter for a single server instance. On Vercel each isolate
 * has its own map, so this slows bursts rather than enforcing a global cap.
 */
export function rateLimit(
  key: string,
  limit: number,
  windowMs: number
): { ok: boolean; retryAfter: number } {
  const now = Date.now();
  if (buckets.size > MAX_BUCKETS) buckets.clear();

  const bucket = buckets.get(key);
  if (!bucket || now > bucket.reset) {
    buckets.set(key, { count: 1, reset: now + windowMs });
    return { ok: true, retryAfter: 0 };
  }
  if (bucket.count >= limit) {
    return { ok: false, retryAfter: Math.ceil((bucket.reset - now) / 1000) };
  }
  bucket.count += 1;
  return { ok: true, retryAfter: 0 };
}

export function rateLimitResponse(retryAfter: number) {
  return {
    status: 429,
    headers: { 'Retry-After': String(retryAfter) },
    body: { error: 'Too many requests. Please wait a moment and try again.' },
  };
}
