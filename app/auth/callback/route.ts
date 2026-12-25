import { createServerClient } from '@supabase/ssr';
import { NextRequest, NextResponse } from 'next/server';
import type { EmailOtpType } from '@supabase/supabase-js';
import { analyzePathFromPending, pendingReportFromMetadata } from '@/lib/pending-report';

const OTP_TYPES = new Set<EmailOtpType>([
  'signup',
  'invite',
  'magiclink',
  'recovery',
  'email_change',
  'email',
]);

function isEmailOtpType(value: string | null): value is EmailOtpType {
  return !!value && OTP_TYPES.has(value as EmailOtpType);
}

function errorRedirect(request: NextRequest) {
  return NextResponse.redirect(new URL('/auth/error', request.url));
}

function successPath(url: URL): string {
  if (url.searchParams.get('next') === '/reset-password' || url.searchParams.get('type') === 'recovery') {
    return '/reset-password';
  }
  return '/dashboard';
}

/**
 * Confirms a signup and starts a session.
 * PKCE links arrive with ?code= and use exchangeCodeForSession.
 * Email templates that pass token_hash use verifyOtp.
 * Success goes to the dashboard, or to /analyze with saved report URLs.
 * Failure goes to a plain error page.
 */
export async function GET(request: NextRequest) {
  const url = new URL(request.url);
  const code = url.searchParams.get('code');
  const tokenHash = url.searchParams.get('token_hash');
  const type = url.searchParams.get('type');

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!supabaseUrl || !supabaseKey || (!code && !tokenHash)) {
    return errorRedirect(request);
  }

  const pendingCookies: { name: string; value: string; options?: Record<string, unknown> }[] = [];

  const supabase = createServerClient(supabaseUrl, supabaseKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        pendingCookies.push(...cookiesToSet);
      },
    },
  });

  let authed = false;

  if (code) {
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) authed = true;
    else console.error('auth callback exchangeCodeForSession failed');
  }

  if (!authed && tokenHash && isEmailOtpType(type)) {
    const { error } = await supabase.auth.verifyOtp({ type, token_hash: tokenHash });
    if (!error) authed = true;
    else console.error('auth callback verifyOtp failed');
  }

  if (!authed) return errorRedirect(request);

  let dest = successPath(url);
  if (dest === '/dashboard') {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    const pending = pendingReportFromMetadata(user?.user_metadata);
    if (pending) dest = analyzePathFromPending(pending, user?.email);
  }

  const response = NextResponse.redirect(new URL(dest, request.url));
  pendingCookies.forEach(({ name, value, options }) => {
    response.cookies.set(name, value, options);
  });
  return response;
}
