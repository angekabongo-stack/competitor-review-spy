import { NextRequest, NextResponse } from 'next/server';
import { unsubscribeMarketing } from '@/lib/email-audience';
import { readUnsubscribeToken } from '@/lib/unsubscribe-token';

export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  const token = new URL(req.url).searchParams.get('token') ?? '';
  const email = readUnsubscribeToken(token);
  if (!email) {
    return NextResponse.json({ ok: false }, { status: 400 });
  }
  const result = await unsubscribeMarketing(email);
  return NextResponse.json({ ok: result.ok }, { status: result.ok ? 200 : 500 });
}

export async function GET(req: NextRequest) {
  const token = new URL(req.url).searchParams.get('token') ?? '';
  const dest = new URL('/unsubscribe', req.url);
  if (token) dest.searchParams.set('token', token);
  return NextResponse.redirect(dest);
}
