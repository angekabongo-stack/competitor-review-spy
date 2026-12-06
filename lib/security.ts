import { timingSafeEqual } from 'crypto';
import type { NextRequest } from 'next/server';

export function sanitizePlain(value: unknown, max = 200): string {
  return String(value ?? '').replace(/[\u0000-\u001F\u007F]/g, '').slice(0, max);
}

export function escapeHtml(value: unknown): string {
  return String(value ?? '')
    .replace(/[\u0000-\u001F\u007F]/g, '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function safeEqual(a: string, b: string): boolean {
  const left = Buffer.from(a);
  const right = Buffer.from(b);
  if (left.length !== right.length) return false;
  return timingSafeEqual(left, right);
}

/** Rejects when the secret is unset, so a missing env var cannot authorize anyone. */
export function bearerAuthorized(req: NextRequest, envName: string): boolean {
  const secret = process.env[envName];
  if (!secret) return false;
  const header = req.headers.get('authorization') ?? '';
  return safeEqual(header, `Bearer ${secret}`);
}

export function headerSecretAuthorized(
  provided: string | null,
  envName: string
): boolean {
  const secret = process.env[envName];
  if (!secret || !provided) return false;
  return safeEqual(provided, secret);
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function isEmail(value: string): boolean {
  return value.length <= 320 && EMAIL_RE.test(value);
}

export function isHttpUrl(value: string): boolean {
  if (value.length > 2000) return false;
  try {
    const url = new URL(value);
    return url.protocol === 'https:' || url.protocol === 'http:';
  } catch {
    return false;
  }
}

const ALLOWED_APP_HOSTS = new Set([
  'competitor-review-spy.com',
  'www.competitor-review-spy.com',
  'localhost',
  'localhost:3000',
]);

/**
 * Base URL for Stripe return links. Never trusts an arbitrary Host header,
 * which would let a caller set the post-payment redirect.
 */
export function safeAppBaseUrl(req: NextRequest): string {
  const configured = process.env.NEXT_PUBLIC_BASE_URL;
  if (configured) {
    try {
      const url = new URL(configured);
      const host = url.host;
      const preview =
        url.protocol === 'https:' &&
        host.endsWith('.vercel.app') &&
        host.includes('competitor-review');
      if (
        (url.protocol === 'https:' || url.hostname === 'localhost') &&
        (ALLOWED_APP_HOSTS.has(host) || ALLOWED_APP_HOSTS.has(url.hostname) || preview)
      ) {
        return url.origin;
      }
    } catch {
      // fall through to the request host check
    }
  }

  const rawHost = (req.headers.get('x-forwarded-host') ?? req.headers.get('host') ?? '')
    .split(',')[0]
    .trim();
  const hostname = rawHost.split(':')[0];
  const preview =
    hostname.endsWith('.vercel.app') && hostname.includes('competitor-review');
  if (ALLOWED_APP_HOSTS.has(rawHost) || ALLOWED_APP_HOSTS.has(hostname) || preview) {
    const proto = hostname === 'localhost' ? 'http' : 'https';
    return `${proto}://${rawHost}`;
  }

  return 'https://competitor-review-spy.com';
}

export function safeHexColor(value: unknown, fallback = '#FF3232'): string {
  if (typeof value === 'string' && /^#[0-9a-fA-F]{3,8}$/.test(value)) return value;
  return fallback;
}

export function clampNumber(value: unknown, min: number, max: number, fallback: number): number {
  const n = typeof value === 'number' ? value : Number(value);
  if (!Number.isFinite(n)) return fallback;
  return Math.min(max, Math.max(min, n));
}
