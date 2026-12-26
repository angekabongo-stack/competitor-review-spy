import { normalizePlaceId } from './google-places';

export interface PlaceLookupMeta {
  city: string;
  businessPlaceId: string;
  competitorPlaceIds: string[];
}

export function placeIdsFromMetadata(
  metadata: Record<string, string> | null | undefined,
): PlaceLookupMeta {
  const city = (metadata?.city ?? '').trim();
  const businessPlaceId = normalizePlaceId(metadata?.business_place_id) ?? '';
  let competitorPlaceIds: string[] = [];
  const raw = metadata?.competitor_place_ids;
  if (raw) {
    try {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        competitorPlaceIds = parsed.map((id) => normalizePlaceId(String(id)) ?? '');
      }
    } catch {
      competitorPlaceIds = raw.split(',').map((id) => normalizePlaceId(id) ?? '');
    }
  }
  return { city, businessPlaceId, competitorPlaceIds };
}
