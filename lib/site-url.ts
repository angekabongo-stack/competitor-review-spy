/**
 * Origin used in Supabase email confirmation links.
 * NEXT_PUBLIC_SITE_URL when set, otherwise the browser origin (the page the
 * visitor loaded). Signup runs in the browser, so that origin is the request origin.
 */
export function publicSiteOrigin(): string {
  const configured = process.env.NEXT_PUBLIC_SITE_URL?.trim().replace(/\/$/, '');
  if (configured) return configured;
  if (typeof window !== 'undefined' && window.location?.origin) {
    return window.location.origin;
  }
  return '';
}

const RESET_PATH = '/reset-password';

function withOrigin(path: string): string {
  const origin = publicSiteOrigin();
  return origin ? `${origin}${path}` : path;
}

/** Scanner-safe confirmation landing page. GET must not consume the token. */
export function authConfirmUrl(nextPath?: string): string {
  const path =
    nextPath === RESET_PATH
      ? `/auth/confirm?next=${encodeURIComponent(RESET_PATH)}`
      : '/auth/confirm';
  return withOrigin(path);
}

export function authCallbackUrl(nextPath?: string): string {
  const path =
    nextPath === RESET_PATH
      ? `/auth/callback?next=${encodeURIComponent(RESET_PATH)}`
      : '/auth/callback';
  return withOrigin(path);
}
