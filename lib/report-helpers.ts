import type { BusinessAnalysis, ReviewSample } from './types';

// Health score. Response rate used to be 40% and is removed: Places API (New)
// does not return owner replies, so that input was always 0.
// The 40% is split across the remaining factors in proportion to their old shares
// (rating 30, 5-star 20, volume 10, which summed to 60):
//   rating   30/60 = 50%     = 1/2
//   5-star   20/60 = 33.3%   = 1/3
//   volume   10/60 = 16.7%   = 1/6
// 1/2 + 1/3 + 1/6 = 1, so the score still lands on 0-100.
export const HEALTH_SCORE_WEIGHTS = {
  rating: 1 / 2,
  fiveStar: 1 / 3,
  volume: 1 / 6,
} as const;

export const HEALTH_SCORE_WEIGHT_COPY =
  'Weighted: star rating (50%), 5-star rate (33.3%), review volume (16.7%)';

export function calcHealthScore(business: BusinessAnalysis): number {
  const ratingScore = (business.avg_rating / 5) * 100 * HEALTH_SCORE_WEIGHTS.rating;
  const fiveStarScore = business.five_star_rate * HEALTH_SCORE_WEIGHTS.fiveStar;
  const volumeScore = Math.min(business.total_reviews / 300, 1) * 100 * HEALTH_SCORE_WEIGHTS.volume;
  const total = ratingScore + fiveStarScore + volumeScore;
  return Math.round(Math.min(100, Math.max(0, total)));
}

export function healthScoreLabel(score: number): { label: string; color: string; hexColor: string } {
  if (score >= 80) return { label: 'Excellent',   color: 'green-positive', hexColor: '#3ECF8E' };
  if (score >= 65) return { label: 'Good',        color: 'green-positive', hexColor: '#3ECF8E' };
  if (score >= 50) return { label: 'Average',     color: 'yellow-400',    hexColor: '#facc15' };
  if (score >= 35) return { label: 'Below Avg',   color: 'orange-400',    hexColor: '#fb923c' };
  return              { label: 'Critical',     color: 'red-accent',    hexColor: '#FF3232' };
}

// Competitive ranks. Response rate is not ranked: the field is not real data.
export interface CompetitiveRanks {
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
    avgRating:    rank('avg_rating'),
    totalReviews: rank('total_reviews'),
    fiveStarRate: rank('five_star_rate'),
  };
}

export function getUnansweredNegative(business: BusinessAnalysis): ReviewSample[] {
  return unansweredNegativeReviews(business).slice(0, 3);
}

export function unansweredNegativeReviews(business: BusinessAnalysis): ReviewSample[] {
  return (business.reviews_sample ?? []).filter(r => r.rating <= 3 && !r.has_response);
}

export function countUnansweredNegative(business: BusinessAnalysis | null | undefined): number {
  if (!business) return 0;
  return unansweredNegativeReviews(business).length;
}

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
  const unansweredNeg = getUnansweredNegative(business);

  if (unansweredNeg.length > 0) {
    actions.push({
      priority: 1,
      timeframe: 'Today',
      title: `Reply to your ${unansweredNeg.length} unanswered negative review${unansweredNeg.length > 1 ? 's' : ''}`,
      body: 'A short, professional reply shows every future reader that you listen. Thank them, apologize for their experience, and invite them to contact you directly.',
      urgency: 'critical',
    });
  }

  if (competitors.length > 0) {
    const topVolComp = competitors.reduce((best, c) =>
      c.total_reviews > best.total_reviews ? c : best
    );
    if (topVolComp.total_reviews > business.total_reviews * 1.3) {
      actions.push({
        priority: actions.length + 1,
        timeframe: 'This month',
        title: 'Launch a review request campaign',
        body: `${topVolComp.name} has ${topVolComp.total_reviews - business.total_reviews} more reviews than you. Send your last 20 happy customers a short text with a direct link to your Google review form.`,
        urgency: 'high',
      });
    }

    const topRatingComp = competitors.reduce((best, c) =>
      c.avg_rating > best.avg_rating ? c : best
    );
    if (topRatingComp.avg_rating - business.avg_rating > 0.3) {
      actions.push({
        priority: actions.length + 1,
        timeframe: 'Ongoing',
        title: 'Improve your 5-star rate',
        body: `Your average rating is ${business.avg_rating.toFixed(1)} vs ${topRatingComp.avg_rating.toFixed(1)} for ${topRatingComp.name}. Ask right after a great experience, when people are most likely to leave five stars.`,
        urgency: 'medium',
      });
    }
  }

  actions.push({
    priority: actions.length + 1,
    timeframe: 'Long-term',
    title: 'Reply to new reviews while they are fresh',
    body: 'A quick reply to every new review shows the next customer you are paying attention.',
    urgency: 'medium',
  });

  return actions.slice(0, 4);
}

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
