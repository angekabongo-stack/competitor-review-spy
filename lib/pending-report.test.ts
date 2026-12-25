import assert from 'node:assert/strict';
import test from 'node:test';
import {
  analyzePathFromPending,
  pendingReportFromMetadata,
  pendingReportMetadata,
} from './pending-report';

const pending = {
  business_url: 'https://maps.google.com/?cid=1',
  competitor_1: 'https://maps.google.com/?cid=2',
  competitor_2: 'https://maps.google.com/?cid=3',
  competitor_3: '',
  industry: 'Retail',
};

test('pending report metadata round-trips into an analyze path', () => {
  const parsed = pendingReportFromMetadata(pendingReportMetadata(pending));
  assert.deepEqual(parsed, pending);
  const path = analyzePathFromPending(pending, 'owner@example.com');
  assert.match(path, /^\/analyze\?/);
  assert.match(path, /email=owner%40example.com/);
  assert.match(path, /competitor_1=/);
  assert.match(path, /industry=Retail/);
  assert.doesNotMatch(path, /competitor_3=/);
});

test('pending report metadata ignores incomplete or invalid URLs', () => {
  assert.equal(pendingReportFromMetadata({ pending_business_url: 'not-a-url' }), null);
  assert.equal(
    pendingReportFromMetadata({
      pending_business_url: pending.business_url,
      pending_competitor_1: pending.competitor_1,
    }),
    null,
  );
});
