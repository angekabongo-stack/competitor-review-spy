import { getServiceSupabase } from './supabase';
import type { BusinessAnalysis } from './types';
import { calcHealthScore, countUnansweredNegative } from './report-helpers';
import {
  currentSnapshotMonth,
  firstNameFallback,
  formatReportDate,
  unansweredNegativeFallback,
  type MergeFields,
} from './email-merge';

const PAID_REPORT_STATUSES = ['paid', 'data_fetched', 'email_sent'];

function asBusiness(value: unknown): BusinessAnalysis | null {
  if (!value || typeof value !== 'object') return null;
  const row = value as Partial<BusinessAnalysis>;
  if (typeof row.name !== 'string') return null;
  return row as BusinessAnalysis;
}

function asBusinessList(value: unknown): BusinessAnalysis[] {
  if (!Array.isArray(value)) return [];
  return value.map(asBusiness).filter((item): item is BusinessAnalysis => Boolean(item));
}

export async function lookupLeadName(email: string): Promise<string | null> {
  const supabase = getServiceSupabase();
  const normalized = email.trim().toLowerCase();

  const facebook = await supabase
    .from('facebook_leads')
    .select('name')
    .ilike('email', normalized)
    .maybeSingle();
  if (!facebook.error && typeof facebook.data?.name === 'string' && facebook.data.name.trim()) {
    return facebook.data.name;
  }

  return null;
}

export async function hasFreeSnapshot(email: string): Promise<boolean> {
  const supabase = getServiceSupabase();
  const { data, error } = await supabase
    .from('facebook_leads')
    .select('id, source')
    .ilike('email', email.trim().toLowerCase())
    .maybeSingle();
  if (error || !data) return false;
  return data.source === 'free_report';
}

export async function isOnFacebookLeadFlow(email: string): Promise<boolean> {
  const supabase = getServiceSupabase();
  const { data, error } = await supabase
    .from('facebook_leads')
    .select('id, unsubscribed, finished')
    .ilike('email', email.trim().toLowerCase())
    .maybeSingle();
  if (error || !data) return false;
  return !data.unsubscribed;
}

export async function isOnLeadsDrip(email: string): Promise<boolean> {
  const supabase = getServiceSupabase();
  const { data, error } = await supabase
    .from('email_sequences')
    .select('id, unsubscribed, finished')
    .ilike('email', email.trim().toLowerCase())
    .eq('list_type', 'leads')
    .maybeSingle();
  if (error || !data) return false;
  return !data.unsubscribed && !data.finished;
}

export async function reviewReplyOptInForEmail(email: string): Promise<boolean> {
  const supabase = getServiceSupabase();
  const { data, error } = await supabase
    .from('analyses')
    .select('reviewreply_opt_in')
    .ilike('email', email.trim().toLowerCase())
    .in('status', PAID_REPORT_STATUSES)
    .order('created_at', { ascending: false })
    .limit(1);
  if (error) return false;
  return Boolean(data?.[0]?.reviewreply_opt_in);
}

export async function mergeFieldsForEmail(
  email: string,
  extras: MergeFields = {},
): Promise<MergeFields> {
  const name = extras.first_name ?? (await lookupLeadName(email));
  const fields: MergeFields = {
    snapshot_month: extras.snapshot_month ?? currentSnapshotMonth(),
    trial_end_date: extras.trial_end_date ?? null,
    replies_posted: extras.replies_posted ?? null,
    ...extras,
    first_name: firstNameFallback(
      typeof (extras.first_name ?? name) === 'string' ? String(extras.first_name ?? name) : null,
      email,
    ),
  };

  const supabase = getServiceSupabase();
  const { data, error } = await supabase
    .from('analyses')
    .select('created_at, business_data, competitors_data')
    .ilike('email', email.trim().toLowerCase())
    .in('status', PAID_REPORT_STATUSES)
    .order('created_at', { ascending: true })
    .limit(1);

  if (error || !data?.[0]) {
    return {
      ...fields,
      unanswered_negative_count: unansweredNegativeFallback(fields.unanswered_negative_count),
    };
  }

  const first = data[0];
  const business = asBusiness(first.business_data);
  const competitors = asBusinessList(first.competitors_data);
  const score = business ? calcHealthScore(business) : null;

  return {
    ...fields,
    business_name: fields.business_name ?? business?.name ?? null,
    competitor_name: fields.competitor_name ?? competitors[0]?.name ?? null,
    score: fields.score ?? (score === null ? null : score),
    unanswered_negative_count: unansweredNegativeFallback(
      fields.unanswered_negative_count ?? (business ? countUnansweredNegative(business) : 0),
    ),
    report_date: fields.report_date ?? formatReportDate(first.created_at),
  };
}
