import { getServiceSupabase } from './supabase';
import { sendResultsEmail } from './resend';
import { enrollBuyerDrip } from './email-audience';
import type { AnalysisRecord, BusinessAnalysis } from './types';

const SENDABLE_STATUSES = ['paid', 'data_fetched'] as const;

/**
 * Send the paid report email when analysis data is ready and the email has not
 * been confirmed sent. Marks `email_sent` only after Resend accepts the message.
 */
export async function deliverReportEmailIfNeeded(
  analysisId: string,
  reviewReplyOptIn = false,
): Promise<boolean> {
  const supabase = getServiceSupabase();
  const { data: record, error } = await supabase
    .from('analyses')
    .select('*')
    .eq('id', analysisId)
    .single();

  if (error || !record) {
    console.error('deliverReportEmailIfNeeded: analysis lookup failed');
    return false;
  }

  const analysis = record as AnalysisRecord;
  if (analysis.status === 'email_sent') return true;
  if (!SENDABLE_STATUSES.includes(analysis.status as (typeof SENDABLE_STATUSES)[number])) {
    return false;
  }
  if (!analysis.email || !analysis.business_data) return false;

  const competitors = (analysis.competitors_data ?? []).filter(
    (c): c is BusinessAnalysis => Boolean(c),
  );

  let firstName: string | undefined;
  if (analysis.user_id) {
    firstName = (await supabase.auth.admin.getUserById(analysis.user_id)).data?.user
      ?.user_metadata?.name;
  }

  try {
    await sendResultsEmail(analysis.email, analysis.business_data, competitors, {
      firstName,
      reviewReplyOptIn:
        Boolean(analysis.reviewreply_opt_in) || reviewReplyOptIn,
    });
  } catch (err) {
    console.error(
      'deliverReportEmailIfNeeded: send failed:',
      err instanceof Error ? err.message : 'unknown error',
    );
    return false;
  }

  const { error: statusError } = await supabase
    .from('analyses')
    .update({ status: 'email_sent' })
    .eq('id', analysisId)
    .in('status', [...SENDABLE_STATUSES]);

  if (statusError) {
    console.error('deliverReportEmailIfNeeded: status update failed:', statusError.message);
  }

  await enrollBuyerDrip(analysis.email);
  return true;
}
