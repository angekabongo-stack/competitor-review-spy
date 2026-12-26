import assert from 'node:assert/strict';
import test from 'node:test';
import {
  buildScopedQuery,
  extractPlaceId,
  extractSearchQuery,
  isBusinessLookupValue,
  nameMatchScore,
  normalizePlaceId,
  pickBestPlaceMatch,
  placeIdMapsUrl,
} from './google-places';

test('place ids are read from raw ids and Maps URLs', () => {
  assert.equal(normalizePlaceId('places/ChIJ1234567890'), 'ChIJ1234567890');
  assert.equal(extractPlaceId('ChIJ1234567890'), 'ChIJ1234567890');
  assert.equal(
    extractPlaceId('https://www.google.com/maps/search/?api=1&query=Google&query_place_id=ChIJ1234567890'),
    'ChIJ1234567890',
  );
  assert.equal(
    extractPlaceId('https://maps.google.com/?q=place_id:ChIJ1234567890'),
    'ChIJ1234567890',
  );
  assert.equal(extractPlaceId('Whitby Dental Care'), null);
});

test('fallback search appends city unless it is already present', () => {
  assert.equal(buildScopedQuery('Whitby Dental Care', 'Whitby'), 'Whitby Dental Care, Whitby');
  assert.equal(
    buildScopedQuery('Whitby Dental Care, Whitby', 'Whitby'),
    'Whitby Dental Care, Whitby',
  );
  assert.equal(
    extractSearchQuery('https://www.google.com/maps/place/Thickson+Ridge+Dental/@43.8,-78.9'),
    'Thickson Ridge Dental',
  );
});

test('loose nearby names are rejected instead of taking the first hit', () => {
  const places = [
    { displayName: { text: 'Whitby Dental Centre' } },
    { displayName: { text: 'Whitby Dental Care' } },
    { displayName: { text: 'Thickson Square' } },
  ];

  assert.equal(pickBestPlaceMatch('Whitby Dental Care', places)?.displayName?.text, 'Whitby Dental Care');
  assert.equal(pickBestPlaceMatch('Whitby Dental Care, Whitby', places)?.displayName?.text, 'Whitby Dental Care');
  assert.equal(pickBestPlaceMatch('Thickson Ridge Dental', places), null);
  assert.ok(nameMatchScore('Whitby Dental Care', 'Whitby Dental Centre') < 0.8);
  assert.ok(nameMatchScore('Thickson Ridge Dental', 'Thickson Square') < 0.8);
});

test('checkout lookup values accept names, URLs, and place ids', () => {
  assert.equal(isBusinessLookupValue('Whitby Dental Care'), true);
  assert.equal(isBusinessLookupValue('https://maps.google.com/?cid=1'), true);
  assert.equal(isBusinessLookupValue('x'), false);
  assert.match(placeIdMapsUrl('ChIJ1234567890'), /query_place_id=ChIJ1234567890/);
});
