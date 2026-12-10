import assert from 'node:assert/strict';
import test from 'node:test';
import { readUnsubscribeToken, signUnsubscribeToken } from './unsubscribe-token';

const EMAIL = 'owner@example.com';

async function withSecret(run: () => Promise<void> | void) {
  const prevUnsub = process.env.UNSUBSCRIBE_SECRET;
  const prevCron = process.env.CRON_SECRET;
  process.env.UNSUBSCRIBE_SECRET = 'test-unsubscribe-secret';
  delete process.env.CRON_SECRET;
  try {
    await run();
  } finally {
    if (prevUnsub === undefined) delete process.env.UNSUBSCRIBE_SECRET;
    else process.env.UNSUBSCRIBE_SECRET = prevUnsub;
    if (prevCron === undefined) delete process.env.CRON_SECRET;
    else process.env.CRON_SECRET = prevCron;
  }
}

test('unsubscribe token round-trips the email', async () => {
  await withSecret(() => {
    const token = signUnsubscribeToken(`  ${EMAIL.toUpperCase()} `);
    assert.ok(token);
    assert.equal(readUnsubscribeToken(token as string), EMAIL);
  });
});

test('unsubscribe token rejects tampering', async () => {
  await withSecret(() => {
    const token = signUnsubscribeToken(EMAIL);
    assert.ok(token);
    const [payload, sig] = (token as string).split('.');
    assert.equal(readUnsubscribeToken(`${payload}.${sig.slice(0, -1)}a`), null);
    assert.equal(readUnsubscribeToken('not-a-token'), null);
    assert.equal(readUnsubscribeToken(''), null);
  });
});

test('unsubscribe token falls back to CRON_SECRET', async () => {
  const prevUnsub = process.env.UNSUBSCRIBE_SECRET;
  const prevCron = process.env.CRON_SECRET;
  delete process.env.UNSUBSCRIBE_SECRET;
  process.env.CRON_SECRET = 'cron-fallback-secret';
  try {
    const token = signUnsubscribeToken(EMAIL);
    assert.ok(token);
    assert.equal(readUnsubscribeToken(token as string), EMAIL);
  } finally {
    if (prevUnsub === undefined) delete process.env.UNSUBSCRIBE_SECRET;
    else process.env.UNSUBSCRIBE_SECRET = prevUnsub;
    if (prevCron === undefined) delete process.env.CRON_SECRET;
    else process.env.CRON_SECRET = prevCron;
  }
});

test('unsubscribe token is null when no secret is set', async () => {
  const prevUnsub = process.env.UNSUBSCRIBE_SECRET;
  const prevCron = process.env.CRON_SECRET;
  delete process.env.UNSUBSCRIBE_SECRET;
  delete process.env.CRON_SECRET;
  try {
    assert.equal(signUnsubscribeToken(EMAIL), null);
    assert.equal(readUnsubscribeToken('abc.def'), null);
  } finally {
    if (prevUnsub === undefined) delete process.env.UNSUBSCRIBE_SECRET;
    else process.env.UNSUBSCRIBE_SECRET = prevUnsub;
    if (prevCron === undefined) delete process.env.CRON_SECRET;
    else process.env.CRON_SECRET = prevCron;
  }
});
