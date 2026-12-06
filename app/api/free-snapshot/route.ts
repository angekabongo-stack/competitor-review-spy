import { NextRequest, NextResponse } from 'next/server';
import { fetchPlaceData } from '@/lib/google-places';
import { calcHealthScore, healthScoreLabel } from '@/lib/report-helpers';
import { isHttpUrl } from '@/lib/security';
import { clientIp, rateLimit, rateLimitResponse } from '@/lib/rate-limit';

export async function POST(req: NextRequest) {
  const limited = rateLimit(`places:${clientIp(req)}`, 8, 60_000);
  if (!limited.ok) {
    const blocked = rateLimitResponse(limited.retryAfter);
    return NextResponse.json(blocked.body, { status: blocked.status, headers: blocked.headers });
  }

  let business_url: string;
  try {
    const body = await req.json();
    business_url = (body.business_url ?? '').trim();
  } catch {
    return NextResponse.json({ error: 'Invalid request' }, { status: 400 });
  }

  if (!isHttpUrl(business_url)) {
    return NextResponse.json({ error: 'A valid Google Maps URL is required' }, { status: 400 });
  }

  const data = await fetchPlaceData(business_url);
  if (!data) {
    return NextResponse.json(
      { error: "We couldn't find that business on Google. Try copying the full URL from Google Maps." },
      { status: 404 }
    );
  }

  const score = calcHealthScore(data);
  const { label: score_label, hexColor: score_color } = healthScoreLabel(score);

  return NextResponse.json({
    name: data.name,
    formatted_address: data.formatted_address,
    total_reviews: data.total_reviews,
    avg_rating: data.avg_rating,
    reviews_per_month: data.reviews_per_month,
    five_star_rate: data.five_star_rate,
    health_score: score,
    score_label,
    score_color,
  });
}
