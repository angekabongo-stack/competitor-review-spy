import type { EmailOtpType } from '@supabase/supabase-js';

export const OTP_TYPES = new Set<EmailOtpType>([
  'signup',
  'invite',
  'magiclink',
  'recovery',
  'email_change',
  'email',
]);

const ALLOWED_NEXT = new Set(['/dashboard', '/reset-password', '/analyze']);

export function isEmailOtpType(value: string | null | undefined): value is EmailOtpType {
  return !!value && OTP_TYPES.has(value as EmailOtpType);
}

export function sanitizeNextPath(value: string | null | undefined): string | null {
  if (!value) return null;
  if (!value.startsWith('/') || value.startsWith('//')) return null;
  const path = value.split('?')[0];
  return ALLOWED_NEXT.has(path) ? path : null;
}

export function confirmSuccessPath(
  next: string | null | undefined,
  type: string | null | undefined,
): string {
  const safeNext = sanitizeNextPath(next);
  if (safeNext === '/reset-password' || type === 'recovery') return '/reset-password';
  if (safeNext) return safeNext;
  return '/dashboard';
}

export function confirmHeading(type: string | null | undefined): string {
  if (type === 'recovery') return 'Confirm password reset';
  if (type === 'email_change') return 'Confirm your new email';
  if (type === 'magiclink' || type === 'email') return 'Confirm your login';
  if (type === 'invite') return 'Accept your invite';
  return 'Confirm your email';
}

export function confirmButtonLabel(type: string | null | undefined): string {
  if (type === 'recovery') return 'Continue to reset password';
  return 'Confirm & Continue';
}

export function hasConfirmSecret(
  tokenHash: string | null | undefined,
  code: string | null | undefined,
): boolean {
  return Boolean((tokenHash && tokenHash.trim()) || (code && code.trim()));
}

/** GET must never consume a one-time email token. Scanners prefetch with GET. */
export function shouldVerifyOnGet(): boolean {
  return false;
}

export function signedInRedirectPath(): string {
  return '/dashboard';
}

export function confirmErrorPath(): string {
  return '/auth/error';
}

export function buildConfirmQuery(params: {
  tokenHash?: string | null;
  code?: string | null;
  type?: string | null;
  next?: string | null;
}): string {
  const search = new URLSearchParams();
  if (params.tokenHash) search.set('token_hash', params.tokenHash);
  if (params.code) search.set('code', params.code);
  if (params.type) search.set('type', params.type);
  const next = sanitizeNextPath(params.next);
  if (next) search.set('next', next);
  const qs = search.toString();
  return qs ? `/auth/confirm?${qs}` : '/auth/confirm';
}
