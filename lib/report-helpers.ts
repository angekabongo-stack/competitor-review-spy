import type { BusinessAnalysis, ReviewSample } from './types';

// ─── Health Score ────────────────────────────────────────────────────────────
// Weighted composite: response rate 40%, avg rating 30%, 5-star rate 20%, volume 10%
export function calcHealthScore(business: BusinessAnalysis): number {
  const responseScore = business.response_rate * 0.40;
  const ratingScore   = (business.avg_rating / 5) * 100 * 0.30;
  const fiveStarScore = business.five_star_rate * 0.20;
  const volumeScore   = Math.min(business.total_reviews / 300, 1) * 100 * 0.10;
  return Math.round(responseScore + ratingScore + fiveStarScore + volumeScore);
}

export function healthScoreLabel(score: number): { label: string; color: string; hexColor: string } {
  if (score >= 80) return { label: 'Excellent',   color: 'green-positive', hexColor: '#3ECF8E' };
  if (score >= 65) return { label: 'Good',        color: 'green-positive', hexColor: '#3ECF8E' };
  if (score >= 50) return { label: 'Average',     color: 'yellow-400',    hexColor: '#facc15' };
  if (score >= 35) return { label: 'Below Avg',   color: 'orange-400',    hexColor: '#fb923c' };
  return              { label: 'Critical',     color: 'red-accent',    hexColor: '#FF3232' };
}

// ─── Competitive Ranks ───────────────────────────────────────────────────────
export interface CompetitiveRanks {
  responseRate:  { rank: number; total: number };
  avgRating:     { rank: number; total: number };
  totalReviews:  { rank: number; total: number };
  fiveStarRate:  { rank: number; total: number };
}

export function calcCompetitiveRanks(
  business: BusinessAnalysis,
  competitors: BusinessAnalysis[]
): CompetitiveRanks {
  const all = [business, ...competitors];
  const rank = (key: keyof BusinessAnalysis) => {
    const sorted = [...all].sort((a, b) => (b[key] as number) - (a[key] as number));
    return { rank: sorted.findIndex(b => b.place_id === business.place_id) + 1, total: all.length };
  };
  return {
    responseRate: rank('response_rate'),
    avgRating:    rank('avg_rating'),
    totalReviews: rank('total_reviews'),
    fiveStarRate: rank('five_star_rate'),
  };
}

// ─── Unanswered Negative Reviews ─────────────────────────────────────────────
export function getUnansweredNegative(business: BusinessAnalysis): ReviewSample[] {
  return business.reviews_sample.filter(r => r.rating <= 3 && !r.has_response).slice(0, 3);
}

// ─── Catch-Up Calculator ─────────────────────────────────────────────────────
export function calcCatchUp(business: BusinessAnalysis): {
  responsesNeeded: number;
  weeksAt5PerWeek: number;
  alreadyAt90: boolean;
} {
  const currentResponded = Math.round((business.response_rate / 100) * business.total_reviews);
  const targetResponded  = Math.round(0.90 * business.total_reviews);
  const responsesNeeded  = Math.max(0, targetResponded - currentResponded);
  return {
    responsesNeeded,
    weeksAt5PerWeek: Math.ceil(responsesNeeded / 5),
    alreadyAt90: business.response_rate >= 90,
  };
}

// ─── Revenue Impact ───────────────────────────────────────────────────────────
export function calcRevenueImpact(business: BusinessAnalysis): {
  extraViewsPct: number;
  extraDirectionsPct: number;
  estimatedExtraLeads: number;
  unlocked: boolean;
} {
  const unlocked = business.response_rate >= 90;
  // Proxy: ~2% of Maps views convert to a contact; 23% uplift on views
  const estimatedExtraLeads = Math.max(
    1,
    Math.round(business.total_reviews * 0.015 * 0.23)
  );
  return {
    extraViewsPct: 23,
    extraDirectionsPct: 18,
    estimatedExtraLeads,
    unlocked,
  };
}

// ─── Priority Action Plan ─────────────────────────────────────────────────────
export interface Action {
  priority: number;
  timeframe: string;
  title: string;
  body: string;
  urgency: 'critical' | 'high' | 'medium';
}

export function buildActionPlan(
  business: BusinessAnalysis,
  competitors: BusinessAnalysis[]
): Action[] {
  const actions: Action[] = [];
  const topComp = competitors.reduce((best, c) =>
    c.response_rate > best.response_rate ? c : best
  );
  const unansweredNeg = getUnansweredNegative(business);

  // 1. Unanswered negative reviews — always #1 if they exist
  if (unansweredNeg.length > 0) {
    actions.push({
      priority: 1,
      timeframe: 'Today',
      title: `Respond to your ${unansweredNeg.length} unanswered negative review${unansweredNeg.length > 1 ? 's' : ''}`,
      body: 'Every unanswered 1–3 star review is a public signal that you don\'t care. A professional reply — even a short one — flips the narrative for every future customer reading that thread.',
      urgency: 'critical',
    });
  }

  // 2. Response rate gap
  if (business.response_rate < 70) {
    const gap = topComp.response_rate - business.response_rate;
    actions.push({
      priority: unansweredNeg.length > 0 ? 2 : 1,
      timeframe: 'This week',
      title: `Close the ${gap}% response rate gap`,
      body: `${topComp.name} responds to ${topComp.response_rate}% of reviews — you respond to ${business.response_rate}%. Aim to respond to 5 reviews per day until you hit 90%. Set a daily alarm if needed.`,
      urgency: business.response_rate < 40 ? 'critical' : 'high',
    });
  }

  // 3. Review volume
  const topVolComp = competitors.reduce((best, c) =>
    c.total_reviews > best.total_reviews ? c : best
  );
  if (topVolComp.total_reviews > business.total_reviews * 1.3) {
    actions.push({
      priority: actions.length + 1,
      timeframe: 'This month',
      title: 'Launch a review request campaign',
      body: `${topVolComp.name} has ${topVolComp.total_reviews - business.total_reviews} more reviews than you. Text your last 20 customers a direct Google review link — SMS converts 3–5× better than email for review requests.`,
      urgency: 'high',
    });
  }

  // 4. Rating gap
  const topRatingComp = competitors.reduce((best, c) =>
    c.avg_rating > best.avg_rating ? c : best
  );
  if (topRatingComp.avg_rating - business.avg_rating > 0.3) {
    actions.push({
      priority: actions.length + 1,
      timeframe: 'Ongoing',
      title: 'Improve your 5-star rate',
      body: `Your average rating is ${business.avg_rating.toFixed(1)}★ vs ${topRatingComp.avg_rating.toFixed(1)}★ for ${topRatingComp.name}. Only ask for reviews immediately after a positive interaction — timing is the single biggest lever on star rating.`,
      urgency: 'medium',
    });
  }

  // Always end with automation
  if (business.response_rate < 90) {
    actions.push({
      priority: actions.length + 1,
      timeframe: 'Long-term',
      title: 'Automate your review responses',
      body: 'Manually responding to every review isn\'t sustainable at scale. ReviewReplyAI responds to every new review within minutes, in your brand voice — so your response rate never slips again.',
      urgency: 'medium',
    });
  }

  return actions.slice(0, 4);
}

// ─── Misc helpers ─────────────────────────────────────────────────────────────
export function rankLabel(rank: number, total: number): string {
  if (rank === 1) return `#1 of ${total} 🏆`;
  if (rank === total) return `#${rank} of ${total} ⚠`;
  return `#${rank} of ${total}`;
}

export function rankColor(rank: number, total: number): string {
  if (rank === 1) return '#3ECF8E';
  if (rank === total) return '#FF3232';
  return '#facc15';
}
