export interface PendingReport {
  business_url: string;
  competitor_1: string;
  competitor_2: string;
  competitor_3: string;
  industry: string;
}

function isHttpUrl(value: string): boolean {
  if (value.length > 2000) return false;
  try {
    const url = new URL(value);
    return url.protocol === 'https:' || url.protocol === 'http:';
  } catch {
    return false;
  }
}

function asUrl(value: unknown): string {
  if (typeof value !== 'string') return '';
  const trimmed = value.trim();
  return isHttpUrl(trimmed) ? trimmed : '';
}

function asIndustry(value: unknown): string {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, 80);
}

export function pendingReportFromMetadata(
  metadata: Record<string, unknown> | undefined | null,
): PendingReport | null {
  if (!metadata) return null;
  const business_url = asUrl(metadata.pending_business_url);
  const competitor_1 = asUrl(metadata.pending_competitor_1);
  const industry = asIndustry(metadata.pending_industry);
  if (!business_url || !competitor_1 || !industry) return null;
  return {
    business_url,
    competitor_1,
    competitor_2: asUrl(metadata.pending_competitor_2),
    competitor_3: asUrl(metadata.pending_competitor_3),
    industry,
  };
}

export function analyzePathFromPending(pending: PendingReport, email?: string | null): string {
  const params = new URLSearchParams();
  if (email) params.set('email', email);
  params.set('business_url', pending.business_url);
  params.set('competitor_1', pending.competitor_1);
  if (pending.competitor_2) params.set('competitor_2', pending.competitor_2);
  if (pending.competitor_3) params.set('competitor_3', pending.competitor_3);
  params.set('industry', pending.industry);
  return `/analyze?${params.toString()}`;
}

export function pendingReportMetadata(pending: PendingReport): Record<string, string> {
  return {
    pending_business_url: pending.business_url,
    pending_competitor_1: pending.competitor_1,
    pending_competitor_2: pending.competitor_2,
    pending_competitor_3: pending.competitor_3,
    pending_industry: pending.industry,
  };
}
