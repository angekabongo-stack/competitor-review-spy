import { escapeHtml } from './security';

export interface MergeFields {
  first_name?: string | null;
  business_name?: string | null;
  competitor_name?: string | null;
  score?: string | number | null;
  unanswered_negative_count?: string | number | null;
  report_date?: string | null;
  trial_end_date?: string | null;
  snapshot_month?: string | null;
  replies_posted?: string | number | null;
}

const FALLBACKS: Record<keyof MergeFields, string> = {
  first_name: 'there',
  business_name: 'your business',
  competitor_name: 'your competitor',
  score: 'your score',
  unanswered_negative_count: '0',
  report_date: 'your report date',
  trial_end_date: 'the end of the trial',
  snapshot_month: 'this month',
  replies_posted: '0',
};

export function firstNameFallback(name?: string | null, email?: string | null): string {
  const trimmed = (name ?? '').trim();
  if (!trimmed) return 'there';
  if (trimmed.includes('@')) return 'there';
  const local = (email ?? '').split('@')[0]?.trim().toLowerCase();
  if (local && trimmed.toLowerCase() === local) return 'there';
  const first = trimmed.split(/\s+/)[0] ?? '';
  if (!first || first.includes('@')) return 'there';
  return first;
}

export function formatReportDate(value?: string | Date | null): string {
  if (!value) return FALLBACKS.report_date;
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return FALLBACKS.report_date;
  return date.toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'America/Toronto',
  });
}

export function currentSnapshotMonth(now = new Date()): string {
  return now.toLocaleDateString('en-US', { month: 'long', timeZone: 'America/Toronto' });
}

export function scoreBandLine(score: number | null | undefined): string {
  if (typeof score !== 'number' || !Number.isFinite(score)) {
    return 'Use this score as a starting point, then compare it with the businesses around you.';
  }
  if (score >= 65) {
    return "That's a strong score. The main job now is keeping new reviews coming so it stays that way.";
  }
  if (score >= 50) {
    return "That's a solid base with room to grow. Usually the quickest win is getting more new reviews each month.";
  }
  return "There's real room to improve here, and that's good news: small changes like answering old reviews and asking every happy customer add up quickly.";
}

function fieldValue(key: keyof MergeFields, fields: MergeFields): string {
  const raw = fields[key];
  if (raw === null || raw === undefined) return FALLBACKS[key];
  const text = String(raw).trim();
  return text ? text : FALLBACKS[key];
}

export function applyMergeFields(template: string, fields: MergeFields = {}): string {
  return template.replace(/\{\{\s*([a-z0-9_]+)\s*\}\}/gi, (match, key: string) => {
    if (!(key in FALLBACKS)) return match;
    return escapeHtml(fieldValue(key as keyof MergeFields, fields));
  });
}

export function unansweredNegativeFallback(count: unknown): string {
  if (typeof count === 'number' && Number.isFinite(count) && count >= 0) {
    return String(Math.floor(count));
  }
  if (typeof count === 'string' && /^\d+$/.test(count.trim())) return count.trim();
  return '0';
}
