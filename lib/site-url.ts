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

export function authCallbackUrl(): string {
  const origin = publicSiteOrigin();
  return origin ? `${origin}/auth/callback` : '/auth/callback';
}
