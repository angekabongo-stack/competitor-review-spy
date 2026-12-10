import assert from 'node:assert/strict';
import test from 'node:test';
import { BUYERS_SEQUENCE } from './buyers';
import { FACEBOOK_LEADS_SEQUENCE } from './facebook-leads';
import { FACEBOOK_POOL } from './facebook-pool';
import { LEADS_SEQUENCE } from './leads';

const named = [
  'sarah',
  'carlos',
  'maria r',
  'james t',
  'david m',
  'rachel k',
  'mike t',
  'lisa k',
  'dr. chen',
];

test('marketing sequences do not use named testimonials or a free trial', () => {
  const blob = [
    ...BUYERS_SEQUENCE,
    ...LEADS_SEQUENCE,
    ...FACEBOOK_LEADS_SEQUENCE,
    ...FACEBOOK_POOL,
  ]
    .map((email) => `${email.subject}\n${email.html}`)
    .join('\n')
    .toLowerCase();

  assert.equal(blob.includes('free trial'), false);
  assert.equal(blob.includes('\u2014'), false);
  for (const name of named) {
    assert.equal(blob.includes(name), false, name);
  }
  assert.equal(BUYERS_SEQUENCE.some((email) => email.day === 2), true);
  assert.match(BUYERS_SEQUENCE.find((email) => email.day === 2)?.html ?? '', /UNSUBSCRIBE_LINK/);
});
