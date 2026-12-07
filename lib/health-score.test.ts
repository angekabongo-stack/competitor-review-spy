import assert from 'node:assert/strict';
import test from 'node:test';
import type { BusinessAnalysis } from './types';
import {
  HEALTH_SCORE_WEIGHTS,
  calcHealthScore,
  calcCompetitiveRanks,
  buildActionPlan,
} from './report-helpers';
import { previewLiveCheckoutError } from './stripe';

function business(overrides: Partial<BusinessAnalysis> = {}): BusinessAnalysis {
  return {
    name: 'Test',
    url: 'https://example.com',
    place_id: 'place-1',
    formatted_address: '',
    total_reviews: 0,
    avg_rating: 0,
    response_rate: 0,
    reviews_per_month: 0,
    five_star_rate: 0,
    reviews_sample: [],
    ...overrides,
  };
}

test('health score weights sum to 100%', () => {
  const sum = HEALTH_SCORE_WEIGHTS.rating + HEALTH_SCORE_WEIGHTS.fiveStar + HEALTH_SCORE_WEIGHTS.volume;
  assert.ok(Math.abs(sum - 1) < 1e-12);
  assert.equal(HEALTH_SCORE_WEIGHTS.rating, 0.5);
  assert.equal(HEALTH_SCORE_WEIGHTS.fiveStar, 1 / 3);
  assert.equal(HEALTH_SCORE_WEIGHTS.volume, 1 / 6);
});

test('a perfect profile scores 100 and an empty profile scores 0', () => {
  assert.equal(
    calcHealthScore(business({ avg_rating: 5, five_star_rate: 100, total_reviews: 300, response_rate: 0 })),
    100
  );
  assert.equal(calcHealthScore(business()), 0);
});

test('stored reply rate does not change the score', () => {
  const base = { avg_rating: 4.2, five_star_rate: 58, total_reviews: 48 };
  assert.equal(
    calcHealthScore(business({ ...base, response_rate: 0 })),
    calcHealthScore(business({ ...base, response_rate: 100 }))
  );
});

test('score stays inside 0 to 100', () => {
  const score = calcHealthScore(
    business({ avg_rating: 5, five_star_rate: 100, total_reviews: 10000, response_rate: 100 })
  );
  assert.ok(score >= 0 && score <= 100);
});

test('competitive ranks do not include a reply-rate key', () => {
  const you = business({ place_id: 'you', avg_rating: 4, total_reviews: 10, five_star_rate: 40 });
  const rival = business({ place_id: 'rival', name: 'Rival', avg_rating: 5, total_reviews: 20, five_star_rate: 80 });
  const ranks = calcCompetitiveRanks(you, [rival]);
  assert.deepEqual(Object.keys(ranks).sort(), ['avgRating', 'fiveStarRate', 'totalReviews']);
  assert.equal(ranks.avgRating.rank, 2);
  assert.equal(ranks.totalReviews.total, 2);
});

test('action plan does not mention a measured reply percentage', () => {
  const you = business({ place_id: 'you', avg_rating: 3, total_reviews: 10, five_star_rate: 20, response_rate: 0 });
  const rival = business({
    place_id: 'rival',
    name: 'Rival',
    avg_rating: 4.8,
    total_reviews: 200,
    five_star_rate: 80,
    response_rate: 90,
  });
  const text = buildActionPlan(you, [rival]).map((action) => `${action.title} ${action.body}`).join(' ');
  assert.equal(/response rate/i.test(text), false);
});

test('preview refuses a live Stripe secret and allows a test secret', () => {
  assert.match(
    previewLiveCheckoutError('preview', 'sk_live_example') ?? '',
    /test-mode secret key/
  );
  assert.equal(previewLiveCheckoutError('preview', 'sk_test_example'), null);
  assert.equal(previewLiveCheckoutError('production', 'sk_live_example'), null);
  assert.equal(previewLiveCheckoutError('preview', ''), null);
  assert.equal(previewLiveCheckoutError(undefined, 'sk_live_example'), null);
});
