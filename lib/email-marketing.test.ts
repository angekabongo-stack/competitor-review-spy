import assert from 'node:assert/strict';
import test from 'node:test';
import {
  SENDER_NAME,
  emailAccentOnWhite,
  marketingFooterHtml,
  marketingSendFields,
  personalizeMarketingHtml,
  personalizeTransactionalHtml,
  replyToEmail,
  resendFromHeader,
  transactionalFooterHtml,
} from './email-marketing';

const EMAIL = 'owner@example.com';

function withEnv(values: Record<string, string | undefined>, run: () => void) {
  const prev = new Map<string, string | undefined>();
  for (const key of Object.keys(values)) prev.set(key, process.env[key]);
  for (const [key, value] of Object.entries(values)) {
    if (value === undefined) delete process.env[key];
    else process.env[key] = value;
  }
  try {
    run();
  } finally {
    for (const [key, value] of prev) {
      if (value === undefined) delete process.env[key];
      else process.env[key] = value;
    }
  }
}

test('sender display name is Angel at Competitor Review Spy and the address is unchanged', () => {
  assert.equal(SENDER_NAME, 'Angel at Competitor Review Spy');
  assert.equal(
    resendFromHeader('noreply@competitor-review-spy.com'),
    'Angel at Competitor Review Spy <noreply@competitor-review-spy.com>',
  );
});

test('marketing footer omits the address and reply-to when unset', () => {
  withEnv(
    {
      BUSINESS_MAILING_ADDRESS: undefined,
      REPLY_TO_EMAIL: undefined,
      UNSUBSCRIBE_SECRET: 'footer-secret',
      CRON_SECRET: undefined,
      NEXT_PUBLIC_SITE_URL: 'https://competitor-review-spy.com',
    },
    () => {
      const html = personalizeMarketingHtml(marketingFooterHtml(), EMAIL);
      assert.equal(html.includes('{{'), false);
      assert.match(html, /Competitor Review Spy/);
      assert.match(html, /Unsubscribe/);
      assert.equal(html.includes('123 Main'), false);
      assert.equal(html.includes('\u2014'), false);
      assert.equal(replyToEmail(), undefined);
      const fields = marketingSendFields(EMAIL);
      assert.equal(fields.reply_to, undefined);
      assert.match(fields.headers?.['List-Unsubscribe'] ?? '', /api\/unsubscribe\?token=/);
      assert.equal(fields.headers?.['List-Unsubscribe-Post'], 'List-Unsubscribe=One-Click');
    },
  );
});

test('marketing footer includes the mailing address and reply-to when set', () => {
  withEnv(
    {
      BUSINESS_MAILING_ADDRESS: '123 Main Street\nToronto ON',
      REPLY_TO_EMAIL: 'hello@competitor-review-spy.com',
      UNSUBSCRIBE_SECRET: 'footer-secret',
      NEXT_PUBLIC_SITE_URL: 'https://competitor-review-spy.com',
    },
    () => {
      const html = personalizeMarketingHtml(marketingFooterHtml(), EMAIL);
      assert.match(html, /123 Main Street<br>Toronto ON<br>/);
      assert.equal(replyToEmail(), 'hello@competitor-review-spy.com');
      assert.equal(marketingSendFields(EMAIL).reply_to, 'hello@competitor-review-spy.com');
    },
  );
});

test('transactional footer includes the mailing address when set', () => {
  withEnv({ BUSINESS_MAILING_ADDRESS: '123 Main Street\nToronto ON' }, () => {
    const html = personalizeTransactionalHtml(transactionalFooterHtml());
    assert.match(html, /123 Main Street<br>Toronto ON<br>/);
    assert.equal(html.includes('Unsubscribe'), false);
  });
});

test('an invalid reply-to address is omitted', () => {
  withEnv({ REPLY_TO_EMAIL: 'not-an-email' }, () => {
    assert.equal(replyToEmail(), undefined);
  });
});

test('email footers use a light divider and muted gray text', () => {
  const marketing = marketingFooterHtml();
  const transactional = transactionalFooterHtml();
  assert.match(marketing, /border-top:1px solid #e5e7eb/);
  assert.match(marketing, /color:#6b7280/);
  assert.match(transactional, /border-top:1px solid #e5e7eb/);
  assert.match(transactional, /color:#6b7280/);
  assert.equal(marketing.includes('#080808'), false);
  assert.equal(transactional.includes('#F5F2EB'), false);
});

test('light score colors are darkened for white email backgrounds', () => {
  assert.equal(emailAccentOnWhite('#3ECF8E'), '#047857');
  assert.equal(emailAccentOnWhite('#facc15'), '#a16207');
  assert.equal(emailAccentOnWhite('#fb923c'), '#c2410c');
  assert.equal(emailAccentOnWhite('#FF3232'), '#FF3232');
});
