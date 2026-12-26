import { NextRequest, NextResponse } from 'next/server';
import { searchPlaceCandidates } from '@/lib/google-places';
import { sanitizePlain } from '@/lib/security';
import { clientIp, rateLimit, rateLimitResponse } from '@/lib/rate-limit';

export async function GET(req: NextRequest) {
  const limited = rateLimit(`places-search:${clientIp(req)}`, 30, 60_000);
  if (!limited.ok) {
    const blocked = rateLimitResponse(limited.retryAfter);
    return NextResponse.json(blocked.body, { status: blocked.status, headers: blocked.headers });
  }

  const q = sanitizePlain(req.nextUrl.searchParams.get('q') ?? '', 200).trim();
  const city = sanitizePlain(req.nextUrl.searchParams.get('city') ?? '', 80).trim();

  if (q.length < 2 || !process.env.GOOGLE_PLACES_API_KEY) {
    return NextResponse.json({ results: [] });
  }

  try {
    const results = await searchPlaceCandidates(q, city);
    return NextResponse.json({ results });
  } catch (err) {
    console.error('places search error:', err);
    return NextResponse.json({ results: [] });
  }
}
