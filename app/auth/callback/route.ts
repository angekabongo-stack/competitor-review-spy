import { NextRequest, NextResponse } from 'next/server';
import {
  buildConfirmQuery,
  confirmErrorPath,
  hasConfirmSecret,
  signedInRedirectPath,
} from '@/lib/auth-confirm';
import { createAuthRouteClient, type PendingCookie } from '@/lib/auth-route';

function errorRedirect(request: NextRequest) {
  return NextResponse.redirect(new URL(confirmErrorPath(), request.url));
}

/**
 * Email scanners prefetch GET links. This route never consumes a one-time
 * token. Signed-in visitors go to the dashboard. Everyone else is sent to
 * /auth/confirm, where a POST click finishes verification.
 */
export async function GET(request: NextRequest) {
  const url = new URL(request.url);
  const code = url.searchParams.get('code');
  const tokenHash = url.searchParams.get('token_hash');
  const type = url.searchParams.get('type');
  const next = url.searchParams.get('next');

  const pendingCookies: PendingCookie[] = [];
  const supabase = createAuthRouteClient(request, pendingCookies);
  if (supabase) {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (user) {
      return NextResponse.redirect(new URL(signedInRedirectPath(), request.url));
    }
  }

  if (!hasConfirmSecret(tokenHash, code)) {
    return errorRedirect(request);
  }

  return NextResponse.redirect(
    new URL(
      buildConfirmQuery({ tokenHash, code, type, next }),
      request.url,
    ),
  );
}
