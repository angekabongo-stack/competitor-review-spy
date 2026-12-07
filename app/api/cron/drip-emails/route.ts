import { NextRequest, NextResponse } from 'next/server';
import { Resend } from 'resend';
import { getServiceSupabase } from '@/lib/supabase';
import { BUYERS_SEQUENCE, LEADS_SEQUENCE, type ListType } from '@/lib/email-sequences';
import { brevoFailureLeavesPending, sendBrevoEmail } from '@/lib/brevo';
import { getPoolEmail } from '@/lib/email-sequences/facebook-pool';
import { bearerAuthorized } from '@/lib/security';

const FROM = process.env.RESEND_FROM_EMAIL ?? 'noreply@competitor-review-spy.com';
const FROM_NAME = 'ReviewReply AI';

function getResend(): Resend {
  const key = process.env.RESEND_API_KEY;
  if (!key) throw new Error('RESEND_API_KEY must be set');
  return new Resend(key);
}

export async function GET(req: NextRequest) {
  if (!bearerAuthorized(req, 'CRON_SECRET')) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const supabase = getServiceSupabase();
  const resend = getResend();
  const now = new Date();

  // Fetch all active subscribers not yet finished with their sequence
  const { data: subscribers, error } = await supabase
    .from('email_sequences')
    .select('*')
    .eq('unsubscribed', false)
    .lte('next_send_at', now.toISOString());

  if (error) {
    console.error('drip-emails: email_sequences unavailable:', error.message);
  }

  const due = error ? [] : (subscribers ?? []);

  let sent = 0;
  let failed = 0;

  for (const sub of due) {
    const listType = sub.list_type as ListType;
    const sequence = listType === 'buyers' ? BUYERS_SEQUENCE : LEADS_SEQUENCE;

    // Find the next email in sequence after the last sent day
    const nextEmail = sequence.find((e) => e.day > (sub.last_sent_day ?? 0));

    if (!nextEmail) {
      // Sequence complete — mark finished
      await supabase
        .from('email_sequences')
        .update({ finished: true, next_send_at: null })
        .eq('id', sub.id);
      continue;
    }

    try {
      await resend.emails.send({
        from: `${FROM_NAME} <${FROM}>`,
        to: sub.email,
        subject: nextEmail.subject,
        html: nextEmail.html,
      });

      // Find the day after this one to schedule next send
      const afterThis = sequence.find((e) => e.day > nextEmail.day);
      const daysUntilNext = afterThis
        ? afterThis.day - nextEmail.day
        : null;

      const nextSendAt = daysUntilNext
        ? new Date(Date.now() + daysUntilNext * 24 * 60 * 60 * 1000).toISOString()
        : null;

      await supabase
        .from('email_sequences')
        .update({
          last_sent_day: nextEmail.day,
          last_sent_at: now.toISOString(),
          next_send_at: nextSendAt,
          finished: nextSendAt === null,
        })
        .eq('id', sub.id);

      sent++;
    } catch (err) {
      console.error(`drip-emails: failed for ${sub.email}`, err);
      failed++;
    }
  }

  // --- Facebook scheduled emails (via Brevo) ---
  const { data: fbQueue } = await supabase
    .from('facebook_scheduled_emails')
    .select('id, lead_id, email_index, facebook_leads(email, name)')
    .eq('status', 'pending')
    .lte('send_at', now.toISOString());

  let fbSent = 0;
  let fbFailed = 0;

  for (const row of fbQueue ?? []) {
    const lead = row.facebook_leads as unknown as { email: string; name: string } | null;
    if (!lead?.email) continue;

    const email = getPoolEmail(row.email_index);
    const result = await sendBrevoEmail(
      lead.email,
      lead.name || lead.email,
      email.subject,
      email.html,
      'facebookSequenceEmail',
    );

    if (!result.ok) {
      // Leave pending on auth, rate limit, and server errors so a key fix can still send them.
      if (!brevoFailureLeavesPending(result.status)) {
        const { error: markError } = await supabase
          .from('facebook_scheduled_emails')
          .update({ status: 'failed' })
          .eq('id', row.id);
        if (markError) {
          console.error('drip-emails: could not mark facebook email failed');
        }
      }
      fbFailed++;
      continue;
    }

    const { error: updateError } = await supabase
      .from('facebook_scheduled_emails')
      .update({ status: 'sent', sent_at: now.toISOString() })
      .eq('id', row.id);

    if (updateError) {
      console.error('drip-emails: facebook email was accepted but the sent status was not saved');
      fbFailed++;
      continue;
    }

    fbSent++;
  }

  if (fbFailed > 0) {
    console.error(
      `[brevo] facebookSequence batch sent=${fbSent} failed=${fbFailed} total=${(fbQueue ?? []).length}`,
    );
  }

  return NextResponse.json({
    resend: { sent, failed, total: due.length, skipped: Boolean(error) },
    brevo: { sent: fbSent, failed: fbFailed, total: (fbQueue ?? []).length },
  });
}
