import { NextRequest, NextResponse } from 'next/server';
import { getServiceSupabase } from '@/lib/supabase';
import { sendBrevoEmail, addContactToList } from '@/lib/brevo';
import { FACEBOOK_WELCOME } from '@/lib/email-sequences/facebook-pool';
import { paidReportEmails, stopSalesEmails } from '@/lib/email-audience';
import { isOnLeadsDrip } from '@/lib/email-context';
import { applyMergeFields, firstNameFallback } from '@/lib/email-merge';
import { isEmail, sanitizePlain } from '@/lib/security';
import { clientIp, rateLimit, rateLimitResponse } from '@/lib/rate-limit';

const BREVO_LEADS_LIST_ID = 3;
const FACEBOOK_LAST_INDEX = 6;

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
  const rawName = sanitizePlain(body.name, 80);
  const name = rawName && !rawName.includes('@') ? rawName : '';

  if (!isEmail(email)) {
    return NextResponse.json({ error: 'Valid email required' }, { status: 400 });
  }

  const supabase = getServiceSupabase();
  const isBuyer = (await paidReportEmails([email])).has(email);
  const alreadyOnLeadsDrip = await isOnLeadsDrip(email);

  const { data: existing } = await supabase
    .from('facebook_leads')
    .select('id')
    .eq('email', email)
    .maybeSingle();

  if (existing) {
    if (isBuyer) await stopSalesEmails(email);
    return NextResponse.json({ ok: true });
  }

  if (isBuyer) {
    await supabase.from('facebook_leads').insert({
      email,
      name: name || null,
      source: 'facebook_ad',
      unsubscribed: true,
      finished: true,
      last_scheduled_index: FACEBOOK_LAST_INDEX,
    });
    return NextResponse.json({ ok: true, brevo: { contact: false, email: false } });
  }

  let { error: insertError } = await supabase.from('facebook_leads').insert({
    email,
    name: name || null,
    source: 'facebook_ad',
    last_scheduled_index: alreadyOnLeadsDrip ? FACEBOOK_LAST_INDEX : -1,
    finished: alreadyOnLeadsDrip,
    unsubscribed: alreadyOnLeadsDrip,
  });
  if (insertError) {
    const retry = await supabase.from('facebook_leads').insert({
      email,
      name: name || null,
      source: 'facebook_ad',
    });
    insertError = retry.error;
  }

  if (insertError) {
    console.error('facebook lead insert skipped:', insertError.message);
  }

  const contact = await addContactToList(email, name || undefined, BREVO_LEADS_LIST_ID, {
    operation: 'facebookLeadAddContact',
  });

  const firstName = firstNameFallback(name, email);
  const welcomeEmail = await sendBrevoEmail(
    email,
    firstName,
    FACEBOOK_WELCOME.subject,
    applyMergeFields(FACEBOOK_WELCOME.html, { first_name: firstName }),
    'facebookLeadWelcome',
  );

  if (!alreadyOnLeadsDrip) {
    await supabase
      .from('facebook_leads')
      .update({ last_scheduled_index: 0 })
      .eq('email', email);
  }

  return NextResponse.json({
    ok: true,
    brevo: { contact: contact.ok, email: welcomeEmail.ok },
  });
}
