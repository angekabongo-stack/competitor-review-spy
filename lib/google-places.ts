import type { BusinessAnalysis, ReviewSample } from './types';

// Uses the Places API (New): https://developers.google.com/maps/documentation/places/web-service/overview
// Enable "Places API (New)" in Google Cloud Console + ensure billing is active.

const SEARCH_URL = 'https://places.googleapis.com/v1/places:searchText';
const DETAIL_URL = 'https://places.googleapis.com/v1/places';

const SEARCH_MASK =
  'places.id,places.displayName,places.rating,places.userRatingCount,places.formattedAddress,places.reviews';
const CANDIDATE_MASK =
  'places.id,places.displayName,places.rating,places.userRatingCount,places.formattedAddress';
const DETAIL_MASK =
  'id,displayName,rating,userRatingCount,formattedAddress,reviews';

const PLACE_ID_RE = /^[A-Za-z0-9_-]{10,256}$/;

export interface PlaceCandidate {
  placeId: string;
  name: string;
  formattedAddress: string;
  rating?: number;
  reviewCount?: number;
}

export interface FetchPlaceOptions {
  placeId?: string | null;
  city?: string | null;
}

export function normalizePlaceId(value: string | null | undefined): string | null {
  if (!value) return null;
  const trimmed = value.trim().replace(/^places\//, '');
  return PLACE_ID_RE.test(trimmed) ? trimmed : null;
}

export function extractPlaceId(input: string): string | null {
  const raw = input.trim();
  const direct = normalizePlaceId(raw);
  if (direct && !raw.includes(' ') && !raw.includes('/')) return direct;

  try {
    const parsed = new URL(raw);
    const fromParam =
      parsed.searchParams.get('place_id') ||
      parsed.searchParams.get('query_place_id') ||
      parsed.searchParams.get('q');
    if (fromParam) {
      const stripped = fromParam.replace(/^place_id:/i, '');
      const id = normalizePlaceId(stripped);
      if (id) return id;
    }
  } catch {
    // not a URL
  }

  const embedded = raw.match(/place_id[=:]([A-Za-z0-9_-]{10,256})/i);
  if (embedded) return normalizePlaceId(embedded[1]);
  return null;
}

export function extractSearchQuery(url: string): string {
  try {
    // /maps/place/Business+Name/@...
    const placeMatch = url.match(/\/maps\/place\/([^/@?#]+)/);
    if (placeMatch) {
      return decodeURIComponent(placeMatch[1].replace(/\+/g, ' '));
    }
    // ?q=Business+Name
    const parsed = new URL(url);
    const q = parsed.searchParams.get('q');
    if (q && !/^place_id:/i.test(q)) return q;
  } catch {
    // fall through
  }
  return url;
}

export function buildScopedQuery(nameOrUrl: string, city?: string | null): string {
  const base = extractSearchQuery(nameOrUrl).trim();
  const location = (city ?? '').trim();
  if (!location) return base;
  const lowerBase = base.toLowerCase();
  const lowerLocation = location.toLowerCase();
  if (lowerBase.endsWith(lowerLocation) || lowerBase.includes(`, ${lowerLocation}`)) {
    return base;
  }
  return `${base}, ${location}`;
}

export function normalizeBusinessName(value: string): string {
  return value
    .toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()
    .replace(/\s+/g, ' ');
}

function tokenSet(value: string): Set<string> {
  return new Set(normalizeBusinessName(value).split(' ').filter(Boolean));
}

export function nameMatchScore(query: string, candidate: string): number {
  const q = normalizeBusinessName(query);
  const c = normalizeBusinessName(candidate);
  if (!q || !c) return 0;
  if (q === c) return 1;

  const qTokens = tokenSet(query);
  const cTokens = tokenSet(candidate);
  if (qTokens.size === 0 || cTokens.size === 0) return 0;

  let overlap = 0;
  qTokens.forEach((token) => {
    if (cTokens.has(token)) overlap += 1;
  });
  const union = new Set([...Array.from(qTokens), ...Array.from(cTokens)]).size;
  return overlap / union;
}

export function pickBestPlaceMatch<T extends { displayName?: { text?: string }; name?: string }>(
  query: string,
  places: T[],
): T | null {
  const queryName = extractSearchQuery(query).split(',')[0].trim();
  let best: T | null = null;
  let bestScore = 0;

  for (const place of places) {
    const candidateName = place.displayName?.text ?? place.name ?? '';
    const score = nameMatchScore(queryName, candidateName);
    if (score > bestScore) {
      best = place;
      bestScore = score;
    }
  }

  // Exact or near-exact only. Loose first-hit matching picked the wrong clinic.
  if (!best || bestScore < 0.8) return null;
  return best;
}

export function placeIdMapsUrl(placeId: string): string {
  return `https://www.google.com/maps/search/?api=1&query=Google&query_place_id=${encodeURIComponent(placeId)}`;
}

export function isBusinessLookupValue(value: string): boolean {
  const trimmed = value.trim();
  if (trimmed.length < 2 || trimmed.length > 2000) return false;
  if (extractPlaceId(trimmed)) return true;
  try {
    const url = new URL(trimmed);
    return url.protocol === 'https:' || url.protocol === 'http:';
  } catch {
    return true;
  }
}

interface NewPlaceReview {
  rating: number;
  text?: { text: string };
  authorAttribution?: { displayName: string };
  relativePublishTimeDescription?: string;
  publishTime?: string;
}

interface NewPlace {
  id: string;
  displayName?: { text: string };
  rating?: number;
  userRatingCount?: number;
  formattedAddress?: string;
  reviews?: NewPlaceReview[];
}

function withTimeout(ms: number): AbortSignal {
  return AbortSignal.timeout(ms);
}

function placesKey(): string | null {
  return process.env.GOOGLE_PLACES_API_KEY?.trim() || null;
}

async function searchPlaces(query: string, key: string, fieldMask: string): Promise<NewPlace[]> {
  try {
    const res = await fetch(SEARCH_URL, {
      method: 'POST',
      signal: withTimeout(8000),
      headers: {
        'Content-Type': 'application/json',
        'X-Goog-Api-Key': key,
        'X-Goog-FieldMask': fieldMask,
      },
      body: JSON.stringify({ textQuery: query, pageSize: 5 }),
    });
    const json = await res.json();
    if (!res.ok || json.error) {
      console.error('Places searchText error:', json.error ?? json);
      return [];
    }
    return Array.isArray(json.places) ? (json.places as NewPlace[]) : [];
  } catch (err) {
    console.error('searchPlaces fetch error:', err);
    return [];
  }
}

async function getPlaceDetails(placeId: string, key: string): Promise<NewPlace | null> {
  try {
    const res = await fetch(`${DETAIL_URL}/${placeId}`, {
      signal: withTimeout(8000),
      headers: {
        'X-Goog-Api-Key': key,
        'X-Goog-FieldMask': DETAIL_MASK,
      },
    });
    const json = await res.json();
    if (!res.ok || json.error) {
      console.error('Places details error:', json.error ?? json);
      return null;
    }
    return json as NewPlace;
  } catch (err) {
    console.error('getPlaceDetails fetch error:', err);
    return null;
  }
}

function computeMetrics(place: NewPlace, url: string): BusinessAnalysis {
  const reviews = place.reviews ?? [];

  const fiveStarCount = reviews.filter((r) => r.rating === 5).length;
  const five_star_rate =
    reviews.length > 0 ? Math.round((fiveStarCount / reviews.length) * 100) : 0;

  // Owner responses not available in Places API (New)
  const response_rate = 0;

  // Estimate reviews/month from publish timestamps
  let reviews_per_month = 0;
  const timestamps = reviews
    .map((r) => (r.publishTime ? new Date(r.publishTime).getTime() : 0))
    .filter(Boolean);

  if (timestamps.length >= 2) {
    const oldest = Math.min(...timestamps);
    const newest = Math.max(...timestamps);
    const spanMonths = Math.max((newest - oldest) / (30 * 24 * 3600 * 1000), 0.5);
    reviews_per_month = Math.round(
      (place.userRatingCount ?? 0) / Math.max(spanMonths, 1)
    );
    reviews_per_month = Math.min(reviews_per_month, 500);
  } else if ((place.userRatingCount ?? 0) > 0) {
    reviews_per_month = Math.round((place.userRatingCount ?? 0) / 24);
  }

  const reviews_sample: ReviewSample[] = reviews.map((r) => ({
    rating: r.rating,
    text: r.text?.text ?? '',
    author_name: r.authorAttribution?.displayName ?? 'Anonymous',
    time: r.publishTime ? new Date(r.publishTime).getTime() / 1000 : 0,
    has_response: false,
    relative_time_description: r.relativePublishTimeDescription ?? '',
  }));

  return {
    name: place.displayName?.text ?? 'Unknown Business',
    url,
    place_id: place.id,
    formatted_address: place.formattedAddress ?? '',
    total_reviews: place.userRatingCount ?? 0,
    avg_rating: place.rating ?? 0,
    response_rate,
    reviews_per_month,
    five_star_rate,
    reviews_sample,
  };
}

export async function searchPlaceCandidates(
  query: string,
  city?: string | null,
): Promise<PlaceCandidate[]> {
  const key = placesKey();
  const trimmed = query.trim();
  if (!key || trimmed.length < 2) return [];

  const places = await searchPlaces(buildScopedQuery(trimmed, city), key, CANDIDATE_MASK);
  return places.slice(0, 5).flatMap((place) => {
    const placeId = normalizePlaceId(place.id);
    const name = place.displayName?.text?.trim();
    if (!placeId || !name) return [];
    return [
      {
        placeId,
        name,
        formattedAddress: place.formattedAddress ?? '',
        rating: place.rating,
        reviewCount: place.userRatingCount,
      },
    ];
  });
}

export async function fetchPlaceData(
  url: string,
  options?: FetchPlaceOptions,
): Promise<BusinessAnalysis | null> {
  const key = placesKey();
  if (!key) {
    console.error('GOOGLE_PLACES_API_KEY is not set');
    return null;
  }
  if (!url || url.length > 2000) return null;

  try {
    const placeId =
      normalizePlaceId(options?.placeId) || extractPlaceId(url);

    if (placeId) {
      const details = await getPlaceDetails(placeId, key);
      if (!details) return null;
      return computeMetrics(details, url);
    }

    const query = buildScopedQuery(url, options?.city);
    const places = await searchPlaces(query, key, SEARCH_MASK);
    const extractedName = extractSearchQuery(url);
    const urlWithoutName = extractedName === url && /^https?:\/\//i.test(url);
    const match = urlWithoutName ? places[0] ?? null : pickBestPlaceMatch(url, places);
    if (!match) {
      console.warn('No high-confidence place found for query:', query);
      return null;
    }

    const matchedId = normalizePlaceId(match.id);
    const details = matchedId ? await getPlaceDetails(matchedId, key) : match;
    if (!details) return null;

    return computeMetrics(details, url);
  } catch (err) {
    console.error('fetchPlaceData error:', err);
    return null;
  }
}
