import { NextRequest, NextResponse } from 'next/server';
import { getServiceSupabase } from '@/lib/supabase';
import { sendBrevoEmail, addContactToList } from '@/lib/brevo';
import { getPoolEmail } from '@/lib/email-sequences/facebook-pool';
import { paidReportEmails, stopSalesEmails } from '@/lib/email-audience';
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
  const isBuyer = (await paidReportEmails([email])).has(email);

  // Skip duplicates silently. A buyer is removed from the sales rotation.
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
      name,
      source: 'facebook_ad',
      unsubscribed: true,
      finished: true,
      last_scheduled_index: 8,
    });
    return NextResponse.json({ ok: true, brevo: { contact: false, email: false } });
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

  // Add to Brevo contact list so subscriber counts are tracked.
  // A Brevo failure still returns ok so the lead form can finish.
  const contact = await addContactToList(email, name, BREVO_LEADS_LIST_ID, {
    operation: 'facebookLeadAddContact',
  });

  // Send welcome email immediately (index 0 = first story)
  const welcome = getPoolEmail(0);
  const welcomeEmail = await sendBrevoEmail(
    email,
    name,
    welcome.subject,
    welcome.html,
    'facebookLeadWelcome',
  );

  // Mark index 0 as scheduled so Sunday cron starts from index 1
  await supabase
    .from('facebook_leads')
    .update({ last_scheduled_index: 0 })
    .eq('email', email);

  return NextResponse.json({
    ok: true,
    brevo: { contact: contact.ok, email: welcomeEmail.ok },
  });
}
