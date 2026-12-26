import assert from 'node:assert/strict';
import test from 'node:test';
import { placeIdsFromMetadata } from './place-lookup';

test('place ids round-trip from Stripe metadata without a schema change', () => {
  const lookup = placeIdsFromMetadata({
    city: 'Whitby',
    business_place_id: 'ChIJ1234567890',
    competitor_place_ids: JSON.stringify(['ChIJ0987654321', '', 'places/ChIJ5555555555']),
  });

  assert.equal(lookup.city, 'Whitby');
  assert.equal(lookup.businessPlaceId, 'ChIJ1234567890');
  assert.deepEqual(lookup.competitorPlaceIds, ['ChIJ0987654321', '', 'ChIJ5555555555']);
});

test('missing metadata stays backwards compatible', () => {
  assert.deepEqual(placeIdsFromMetadata(null), {
    city: '',
    businessPlaceId: '',
    competitorPlaceIds: [],
  });
});
