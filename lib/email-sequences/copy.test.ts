import assert from 'node:assert/strict';
import test from 'node:test';
import { BUYERS_SEQUENCE } from './buyers';
import { FACEBOOK_POOL } from './facebook-pool';
import { LEADS_SEQUENCE } from './leads';
import { firstNameFallback, applyMergeFields } from '../email-merge';
import { CRS_REFUND_POLICY_SENTENCE } from '../refund-policy';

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

test('marketing sequences stay short, sourced, and free of em dashes', () => {
  const blob = [
    ...BUYERS_SEQUENCE,
    ...LEADS_SEQUENCE,
    ...FACEBOOK_POOL,
  ]
    .map((email) => `${email.subject}\n${email.html}`)
    .join('\n')
    .toLowerCase();

  assert.equal(FACEBOOK_POOL.length, 7);
  assert.equal(LEADS_SEQUENCE.length, 10);
  assert.equal(BUYERS_SEQUENCE.filter((email) => email.day >= 4).length, 8);
  assert.equal(BUYERS_SEQUENCE[0]?.day, 2);
  assert.equal(BUYERS_SEQUENCE.some((email) => email.day === 4), true);
  assert.equal(blob.includes('\u2014'), false);
  assert.equal(blob.includes('68%'), false);
  assert.equal(/\b3x\b/.test(blob), false);
  assert.equal(blob.includes('rank higher'), false);
  assert.equal(blob.includes('the moment a review lands'), false);
  for (const name of named) {
    assert.equal(blob.includes(name), false, name);
  }
  assert.match(BUYERS_SEQUENCE.find((email) => email.day === 2)?.html ?? '', /UNSUBSCRIBE_LINK/);
  assert.equal(blob.includes('#080808'), false);
  assert.equal(blob.includes('#f5f2eb'), false);
  assert.match(BUYERS_SEQUENCE[0]?.html ?? '', /background:#ffffff/);
  assert.match(LEADS_SEQUENCE[0]?.html ?? '', /background:#ffffff/);
  assert.match(FACEBOOK_POOL[0]?.html ?? '', /background:#ffffff/);
  assert.match(BUYERS_SEQUENCE[0]?.html ?? '', /color:#374151/);
  assert.equal(
    BUYERS_SEQUENCE.filter((email) => email.requiresReviewReplyOptIn).every((email) =>
      /reviewreply/i.test(email.html),
    ),
    true,
  );
});

test('first name fallback never uses the email local part', () => {
  assert.equal(firstNameFallback(null, 'jsmith42@example.com'), 'there');
  assert.equal(firstNameFallback('jsmith42', 'jsmith42@example.com'), 'there');
  assert.equal(firstNameFallback('Pat Lee', 'pat@example.com'), 'Pat');
});

test('merge fields fall back cleanly when values are missing', () => {
  const html = applyMergeFields(
    'Hi {{first_name}}, {{business_name}} on {{report_date}} scored {{score}} with {{unanswered_negative_count}} unanswered. Trial {{trial_end_date}}. {{snapshot_month}}. Replies {{replies_posted}}.',
    {},
  );
  assert.match(html, /Hi there/);
  assert.match(html, /your business/);
  assert.match(html, /your report date/);
  assert.match(html, /your score/);
  assert.equal(html.includes('{{'), false);
});

test('refund policy sentence matches Angel wording', () => {
  assert.equal(CRS_REFUND_POLICY_SENTENCE, 'Refund only if the report fails or has an error.');
});
