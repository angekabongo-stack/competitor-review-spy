import { NextRequest, NextResponse } from 'next/server';
import { createSupabaseServerClient } from '@/lib/supabase-server';
import { authConfirmUrl } from '@/lib/site-url';
import { isEmail } from '@/lib/security';
import { clientIp, rateLimit, rateLimitResponse } from '@/lib/rate-limit';

export async function POST(req: NextRequest) {
  const limited = rateLimit(`resend-confirm:${clientIp(req)}`, 5, 60_000);
  if (!limited.ok) {
    const blocked = rateLimitResponse(limited.retryAfter);
    return NextResponse.json(blocked.body, { status: blocked.status, headers: blocked.headers });
  }

  let email = '';
  try {
    const body = await req.json();
    email = String(body.email ?? '').trim().toLowerCase();
  } catch {
    return NextResponse.json({ error: 'Invalid request' }, { status: 400 });
  }

  if (!isEmail(email)) {
    return NextResponse.json({ error: 'Please enter a valid email address.' }, { status: 400 });
  }

  try {
    const supabase = createSupabaseServerClient();
    const origin =
      process.env.NEXT_PUBLIC_SITE_URL?.trim().replace(/\/$/, '') ||
      process.env.NEXT_PUBLIC_BASE_URL?.trim().replace(/\/$/, '') ||
      '';
    const emailRedirectTo = origin ? `${origin}/auth/confirm` : authConfirmUrl();

    const { error } = await supabase.auth.resend({
      type: 'signup',
      email,
      options: { emailRedirectTo },
    });

    if (error && /rate/i.test(error.message)) {
      return NextResponse.json(
        { error: 'Please wait a minute and try again.' },
        { status: 429 },
      );
    }
  } catch {
    console.error('resend confirmation failed');
  }

  return NextResponse.json({ ok: true });
}
