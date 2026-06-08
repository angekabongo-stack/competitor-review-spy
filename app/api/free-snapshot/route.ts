import { NextRequest, NextResponse } from 'next/server';
import { fetchPlaceData } from '@/lib/google-places';
import { calcHealthScore, healthScoreLabel } from '@/lib/report-helpers';

export async function POST(req: NextRequest) {
  let business_url: string;
  try {
    const body = await req.json();
    business_url = (body.business_url ?? '').trim();
  } catch {
    return NextResponse.json({ error: 'Invalid request' }, { status: 400 });
  }

  if (!business_url) {
    return NextResponse.json({ error: 'business_url is required' }, { status: 400 });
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
