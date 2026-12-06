import { NextRequest, NextResponse } from 'next/server';
import { getServiceSupabase } from '@/lib/supabase';
import { sendBrevoEmail, addContactToList } from '@/lib/brevo';
import { getPoolEmail } from '@/lib/email-sequences/facebook-pool';
import { isEmail, sanitizePlain } from '@/lib/security';
import { clientIp, rateLimit, rateLimitResponse } from '@/lib/rate-limit';

const BREVO_LEADS_LIST_ID = 3;

export async function POST(req: NextRequest) {
  const limited = rateLimit(`lead:${clientIp(req)}`, 5, 60_000);
  if (!limited.ok) {
    const blocked = rateLimitResponse(limited.retryAfter);
    return NextResponse.json(blocked.body, { status: blocked.status, headers: blocked.headers });
  }

  let body: Record<string, string>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 });
  }

  const email = (body.email ?? '').trim().toLowerCase();
  const name = sanitizePlain(body.name, 80) || email.split('@')[0];

  if (!isEmail(email)) {
    return NextResponse.json({ error: 'Valid email required' }, { status: 400 });
  }

  const supabase = getServiceSupabase();

  // Skip duplicates silently
  const { data: existing } = await supabase
    .from('facebook_leads')
    .select('id')
    .eq('email', email)
    .maybeSingle();

  if (existing) {
    return NextResponse.json({ ok: true });
  }

  let { error: insertError } = await supabase.from('facebook_leads').insert({
    email,
    name,
    source: 'facebook_ad',
    last_scheduled_index: -1,
  });
  if (insertError) {
    const retry = await supabase.from('facebook_leads').insert({
      email,
      name,
      source: 'facebook_ad',
    });
    insertError = retry.error;
  }

  if (insertError) {
    console.error('facebook lead insert skipped:', insertError.message);
  }

  // Add to Brevo contact list so subscriber counts are tracked
  await addContactToList(email, name, BREVO_LEADS_LIST_ID);

  // Send welcome email immediately (index 0 = first story)
  const welcome = getPoolEmail(0);
  await sendBrevoEmail(email, name, welcome.subject, welcome.html);

  // Mark index 0 as scheduled so Sunday cron starts from index 1
  await supabase
    .from('facebook_leads')
    .update({ last_scheduled_index: 0 })
    .eq('email', email);

  return NextResponse.json({ ok: true });
}
