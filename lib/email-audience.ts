import { getServiceSupabase } from './supabase';

const PAID_REPORT_STATUSES = ['paid', 'data_fetched', 'email_sent'];

function ilikeExact(value: string): string {
  return value.replace(/\\/g, '\\\\').replace(/%/g, '\\%').replace(/_/g, '\\_');
}

function emailPattern(email: string): string {
  return ilikeExact(email.trim().toLowerCase());
}

export async function paidReportEmails(emails: string[]): Promise<Set<string>> {
  const variants = Array.from(
    new Set(
      emails.flatMap((value) => {
        const trimmed = value.trim();
        if (!trimmed) return [];
        return [trimmed, trimmed.toLowerCase()];
      }),
    ),
  );
  const found = new Set<string>();
  if (variants.length === 0) return found;

  const supabase = getServiceSupabase();
  for (let i = 0; i < variants.length; i += 100) {
    const slice = variants.slice(i, i + 100);
    const { data, error } = await supabase
      .from('analyses')
      .select('email')
      .in('email', slice)
      .in('status', PAID_REPORT_STATUSES);
    if (error) {
      console.warn('paid report lookup:', error.message);
      continue;
    }
    for (const row of data ?? []) {
      if (typeof row.email === 'string' && row.email.trim()) {
        found.add(row.email.trim().toLowerCase());
      }
    }
  }
  return found;
}

async function facebookLeadIds(email: string): Promise<string[]> {
  const supabase = getServiceSupabase();
  const { data, error } = await supabase
    .from('facebook_leads')
    .select('id')
    .ilike('email', emailPattern(email));
  if (error) {
    console.warn('facebook_leads lookup:', error.message);
    return [];
  }
  return (data ?? []).map((row) => row.id).filter((id): id is string => Boolean(id));
}

async function cancelPendingFacebookEmails(email: string): Promise<boolean> {
  const ids = await facebookLeadIds(email);
  if (ids.length === 0) return true;
  const supabase = getServiceSupabase();
  const { error } = await supabase
    .from('facebook_scheduled_emails')
    .update({ status: 'cancelled' })
    .in('lead_id', ids)
    .eq('status', 'pending');
  if (error) {
    console.warn('facebook_scheduled_emails cancel:', error.message);
    return false;
  }
  return true;
}

/** Stop sales sequences after a purchase. Does not touch the buyers drip. */
export async function stopSalesEmails(email: string): Promise<void> {
  const supabase = getServiceSupabase();
  const pattern = emailPattern(email);

  const { error: leadsError } = await supabase
    .from('email_sequences')
    .update({ unsubscribed: true, finished: true, next_send_at: null })
    .ilike('email', pattern)
    .eq('list_type', 'leads');
  if (leadsError) console.warn('email_sequences unsubscribe leads:', leadsError.message);

  const { error: fbError } = await supabase
    .from('facebook_leads')
    .update({ unsubscribed: true, finished: true })
    .ilike('email', pattern);
  if (fbError) console.warn('facebook_leads stop sales:', fbError.message);

  await cancelPendingFacebookEmails(email);
}

export async function enrollBuyerDrip(email: string): Promise<void> {
  try {
    const supabase = getServiceSupabase();
    const normalized = email.trim().toLowerCase();
    const firstEmailAt = new Date(Date.now() + 48 * 60 * 60 * 1000).toISOString();
    const { error } = await supabase.from('email_sequences').upsert(
      { email: normalized, list_type: 'buyers', next_send_at: firstEmailAt },
      { onConflict: 'email,list_type' },
    );
    if (error) console.warn('email_sequences enroll buyers:', error.message);
  } catch (err) {
    console.warn('email_sequences enroll buyers:', err instanceof Error ? err.message : 'failed');
  }
}

/** One-click unsubscribe from marketing: Facebook rotation, drips, and the newsletter. */
export async function unsubscribeMarketing(email: string): Promise<{ ok: boolean }> {
  const supabase = getServiceSupabase();
  const pattern = emailPattern(email);

  const seq = await supabase
    .from('email_sequences')
    .update({ unsubscribed: true, finished: true, next_send_at: null })
    .ilike('email', pattern);
  const fb = await supabase
    .from('facebook_leads')
    .update({ unsubscribed: true, finished: true })
    .ilike('email', pattern);
  const news = await supabase
    .from('newsletter_subscribers')
    .update({ unsubscribed_at: new Date().toISOString() })
    .ilike('email', pattern);

  if (seq.error) console.warn('email_sequences unsubscribe:', seq.error.message);
  if (fb.error) console.warn('facebook_leads unsubscribe:', fb.error.message);
  if (news.error) console.warn('newsletter_subscribers unsubscribe:', news.error.message);

  const cancelled = await cancelPendingFacebookEmails(email);
  const wrote = !seq.error || !fb.error || !news.error;
  return { ok: wrote && cancelled };
}
