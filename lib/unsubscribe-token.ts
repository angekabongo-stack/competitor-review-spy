import { createHmac, timingSafeEqual } from 'crypto';
import { isEmail } from './security';

function unsubscribeSecret(): string | null {
  const secret = process.env.UNSUBSCRIBE_SECRET?.trim() || process.env.CRON_SECRET?.trim();
  return secret || null;
}

export function marketingSiteOrigin(): string {
  const configured = (process.env.NEXT_PUBLIC_SITE_URL || process.env.NEXT_PUBLIC_BASE_URL || '')
    .trim()
    .replace(/\/$/, '');
  return configured || 'https://competitor-review-spy.com';
}

/** HMAC token for one-click unsubscribe. No expiry, so older emails keep working. */
export function signUnsubscribeToken(email: string): string | null {
  const secret = unsubscribeSecret();
  const normalized = email.trim().toLowerCase();
  if (!secret || !isEmail(normalized)) return null;
  const payload = Buffer.from(JSON.stringify({ e: normalized }), 'utf8').toString('base64url');
  const sig = createHmac('sha256', secret).update(payload).digest('base64url');
  return `${payload}.${sig}`;
}

export function readUnsubscribeToken(token: string): string | null {
  const secret = unsubscribeSecret();
  if (!secret) return null;
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [payload, sig] = parts;
  if (!payload || !sig) return null;
  const expected = createHmac('sha256', secret).update(payload).digest('base64url');
  const left = Buffer.from(sig);
  const right = Buffer.from(expected);
  if (left.length !== right.length || !timingSafeEqual(left, right)) return null;
  try {
    const parsed = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8')) as { e?: unknown };
    if (typeof parsed.e !== 'string') return null;
    const email = parsed.e.trim().toLowerCase();
    return isEmail(email) ? email : null;
  } catch {
    return null;
  }
}

export function unsubscribePageUrl(email: string): string | null {
  const token = signUnsubscribeToken(email);
  if (!token) return null;
  return `${marketingSiteOrigin()}/unsubscribe?token=${token}`;
}

export function unsubscribeOneClickUrl(email: string): string | null {
  const token = signUnsubscribeToken(email);
  if (!token) return null;
  return `${marketingSiteOrigin()}/api/unsubscribe?token=${token}`;
}
