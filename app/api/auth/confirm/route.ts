import { NextRequest, NextResponse } from 'next/server';
import { analyzePathFromPending, pendingReportFromMetadata } from '@/lib/pending-report';
import {
  confirmErrorPath,
  confirmSuccessPath,
  hasConfirmSecret,
  isEmailOtpType,
  signedInRedirectPath,
} from '@/lib/auth-confirm';
import { applyPendingCookies, createAuthRouteClient, type PendingCookie } from '@/lib/auth-route';

function errorRedirect(request: NextRequest) {
  return NextResponse.redirect(new URL(confirmErrorPath(), request.url));
}

async function readConfirmFields(request: NextRequest): Promise<{
  tokenHash: string;
  code: string;
  type: string;
  next: string;
}> {
  const contentType = request.headers.get('content-type') ?? '';
  if (contentType.includes('application/json')) {
    const body = await request.json().catch(() => ({}));
    return {
      tokenHash: String(body.token_hash ?? '').trim(),
      code: String(body.code ?? '').trim(),
      type: String(body.type ?? '').trim(),
      next: String(body.next ?? '').trim(),
    };
  }

  const form = await request.formData().catch(() => null);
  if (form) {
    return {
      tokenHash: String(form.get('token_hash') ?? '').trim(),
      code: String(form.get('code') ?? '').trim(),
      type: String(form.get('type') ?? '').trim(),
      next: String(form.get('next') ?? '').trim(),
    };
  }

  const url = new URL(request.url);
  return {
    tokenHash: url.searchParams.get('token_hash')?.trim() ?? '',
    code: url.searchParams.get('code')?.trim() ?? '',
    type: url.searchParams.get('type')?.trim() ?? '',
    next: url.searchParams.get('next')?.trim() ?? '',
  };
}

/**
 * Consumes the one-time email token only on POST, after the visitor clicks
 * Confirm & Continue. GET /auth/confirm never verifies.
 */
export async function POST(request: NextRequest) {
  const { tokenHash, code, type, next } = await readConfirmFields(request);
  if (!hasConfirmSecret(tokenHash, code)) return errorRedirect(request);

  const pendingCookies: PendingCookie[] = [];
  const supabase = createAuthRouteClient(request, pendingCookies);
  if (!supabase) return errorRedirect(request);

  const {
    data: { user: existing },
  } = await supabase.auth.getUser();
  if (existing) {
    return applyPendingCookies(
      NextResponse.redirect(new URL(signedInRedirectPath(), request.url)),
      pendingCookies,
    );
  }

  let authed = false;

  if (code) {
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) authed = true;
    else console.error('auth confirm exchangeCodeForSession failed');
  }

  if (!authed && tokenHash && isEmailOtpType(type || 'signup')) {
    const otpType = isEmailOtpType(type) ? type : 'signup';
    const { error } = await supabase.auth.verifyOtp({ type: otpType, token_hash: tokenHash });
    if (!error) authed = true;
    else console.error('auth confirm verifyOtp failed');
  }

  if (!authed) return errorRedirect(request);

  let dest = confirmSuccessPath(next, type);
  if (dest === '/dashboard') {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    const pending = pendingReportFromMetadata(user?.user_metadata);
    if (pending) dest = analyzePathFromPending(pending, user?.email);
  }

  return applyPendingCookies(
    NextResponse.redirect(new URL(dest, request.url)),
    pendingCookies,
  );
}
