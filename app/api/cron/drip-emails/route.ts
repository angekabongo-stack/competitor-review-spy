import { NextRequest, NextResponse } from 'next/server';
import { Resend } from 'resend';
import { getServiceSupabase } from '@/lib/supabase';
import { BUYERS_SEQUENCE, LEADS_SEQUENCE, type ListType } from '@/lib/email-sequences';
import { brevoFailureLeavesPending, sendBrevoEmail } from '@/lib/brevo';
import { getPoolEmail } from '@/lib/email-sequences/facebook-pool';
import { paidReportEmails, stopSalesEmails } from '@/lib/email-audience';
import { marketingSendFields, personalizeMarketingHtml, resendFromHeader } from '@/lib/email-marketing';
import { applyMergeFields, firstNameFallback } from '@/lib/email-merge';
import {
  hasFreeSnapshot,
  mergeFieldsForEmail,
  reviewReplyOptInForEmail,
} from '@/lib/email-context';
import { bearerAuthorized } from '@/lib/security';

const FROM = process.env.RESEND_FROM_EMAIL ?? 'noreply@competitor-review-spy.com';

function getResend(): Resend {
  const key = process.env.RESEND_API_KEY;
  if (!key) throw new Error('RESEND_API_KEY must be set');
  return new Resend(key);
}

type FbLead = { email: string; name: string | null; unsubscribed: boolean };

function oneLead(value: unknown): FbLead | null {
  const row = Array.isArray(value) ? value[0] : value;
  if (!row || typeof row !== 'object') return null;
  const lead = row as { email?: string; name?: string | null; unsubscribed?: boolean | null };
  if (!lead.email) return null;
  return {
    email: lead.email,
    name: lead.name ?? null,
    unsubscribed: Boolean(lead.unsubscribed),
  };
}

export async function GET(req: NextRequest) {
  if (!bearerAuthorized(req, 'CRON_SECRET')) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const supabase = getServiceSupabase();
  const resend = getResend();
  const now = new Date();

  const { data: subscribers, error } = await supabase
    .from('email_sequences')
    .select('*')
    .eq('unsubscribed', false)
    .lte('next_send_at', now.toISOString());

  if (error) {
    console.error('drip-emails: email_sequences unavailable:', error.message);
  }

  const due = error ? [] : (subscribers ?? []);
  const leadEmails = due
    .filter((sub) => sub.list_type === 'leads' && typeof sub.email === 'string')
    .map((sub) => sub.email as string);
  const buyers = await paidReportEmails(leadEmails);

  let sent = 0;
  let failed = 0;
  let skipped = 0;

  for (const sub of due) {
    const listType = sub.list_type as ListType;
    const recipient = typeof sub.email === 'string' ? sub.email : '';
    if (!recipient) continue;

    if (listType === 'leads' && buyers.has(recipient.trim().toLowerCase())) {
      await stopSalesEmails(recipient);
      skipped++;
      continue;
    }

    const sequence = listType === 'buyers' ? BUYERS_SEQUENCE : LEADS_SEQUENCE;
    const optedIn = listType === 'buyers' ? await reviewReplyOptInForEmail(recipient) : false;
    const snapshotDone = listType === 'leads' ? await hasFreeSnapshot(recipient) : false;

    let nextEmail = sequence.find((item) => item.day > (sub.last_sent_day ?? 0));
    while (nextEmail) {
      if (nextEmail.requiresReviewReplyOptIn && !optedIn) {
        nextEmail = sequence.find((item) => item.day > nextEmail!.day);
        continue;
      }
      if (nextEmail.skipIfSnapshot && snapshotDone) {
        nextEmail = sequence.find((item) => item.day > nextEmail!.day);
        continue;
      }
      break;
    }

    if (!nextEmail) {
      await supabase
        .from('email_sequences')
        .update({ finished: true, next_send_at: null })
        .eq('id', sub.id);
      continue;
    }

    try {
      const fields = await mergeFieldsForEmail(recipient);
      await resend.emails.send({
        from: resendFromHeader(FROM),
        to: recipient,
        subject: applyMergeFields(nextEmail.subject, fields),
        html: personalizeMarketingHtml(applyMergeFields(nextEmail.html, fields), recipient),
        ...marketingSendFields(recipient),
      });

      const afterThis = sequence.find((item) => item.day > nextEmail.day);
      const daysUntilNext = afterThis ? afterThis.day - nextEmail.day : null;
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
      console.error(`drip-emails: failed for ${recipient}`, err);
      failed++;
    }
  }

  const { data: fbQueue } = await supabase
    .from('facebook_scheduled_emails')
    .select('id, lead_id, email_index, facebook_leads(email, name, unsubscribed)')
    .eq('status', 'pending')
    .lte('send_at', now.toISOString());

  const fbEmails = (fbQueue ?? [])
    .map((row) => oneLead(row.facebook_leads)?.email)
    .filter((value): value is string => Boolean(value));
  const fbBuyers = await paidReportEmails(fbEmails);

  let fbSent = 0;
  let fbFailed = 0;
  let fbCancelled = 0;

  for (const row of fbQueue ?? []) {
    const lead = oneLead(row.facebook_leads);
    if (!lead?.email) continue;

    if (lead.unsubscribed || fbBuyers.has(lead.email.trim().toLowerCase())) {
      const { error: cancelError } = await supabase
        .from('facebook_scheduled_emails')
        .update({ status: 'cancelled' })
        .eq('id', row.id);
      if (cancelError) console.error('drip-emails: could not cancel facebook email');
      else fbCancelled++;
      continue;
    }

    const email = getPoolEmail(row.email_index);
    if (!email) {
      const { error: staleError } = await supabase
        .from('facebook_scheduled_emails')
        .update({ status: 'cancelled' })
        .eq('id', row.id);
      if (staleError) console.error('drip-emails: could not cancel retired facebook email');
      else fbCancelled++;
      continue;
    }

    const fields = await mergeFieldsForEmail(lead.email, { first_name: lead.name });
    const result = await sendBrevoEmail(
      lead.email,
      firstNameFallback(lead.name, lead.email),
      applyMergeFields(email.subject, fields),
      applyMergeFields(email.html, fields),
      'facebookSequenceEmail',
    );

    if (!result.ok) {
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
    resend: { sent, failed, suppressed: skipped, total: due.length, skipped: Boolean(error) },
    brevo: { sent: fbSent, failed: fbFailed, cancelled: fbCancelled, total: (fbQueue ?? []).length },
  });
}
