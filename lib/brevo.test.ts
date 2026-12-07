import assert from 'node:assert/strict';
import test from 'node:test';
import {
  addContactToList,
  brevoFailureLeavesPending,
  checkBrevoAccount,
  sendBrevoEmail,
} from './brevo';

const EMAIL = 'person@example.com';
const KEY = 'xkeysib-supersecretvalue';

function captureConsole() {
  const warnings: string[] = [];
  const errors: string[] = [];
  const warn = console.warn;
  const error = console.error;
  console.warn = (...args: unknown[]) => {
    warnings.push(args.map(String).join(' '));
  };
  console.error = (...args: unknown[]) => {
    errors.push(args.map(String).join(' '));
  };
  return {
    warnings,
    errors,
    restore() {
      console.warn = warn;
      console.error = error;
    },
  };
}

async function withKey(value: string | undefined, run: () => Promise<void>) {
  const prev = process.env.BREVO_API_KEY;
  if (value === undefined) delete process.env.BREVO_API_KEY;
  else process.env.BREVO_API_KEY = value;
  try {
    await run();
  } finally {
    if (prev === undefined) delete process.env.BREVO_API_KEY;
    else process.env.BREVO_API_KEY = prev;
  }
}

async function withFetch(impl: typeof fetch, run: () => Promise<void>) {
  const prev = globalThis.fetch;
  globalThis.fetch = impl;
  try {
    await run();
  } finally {
    globalThis.fetch = prev;
  }
}

test('brevoFailureLeavesPending retries auth and server errors only', () => {
  assert.equal(brevoFailureLeavesPending(0), true);
  assert.equal(brevoFailureLeavesPending(401), true);
  assert.equal(brevoFailureLeavesPending(429), true);
  assert.equal(brevoFailureLeavesPending(500), true);
  assert.equal(brevoFailureLeavesPending(400), false);
  assert.equal(brevoFailureLeavesPending(404), false);
});

test('missing BREVO_API_KEY warns and does not call Brevo', async () => {
  let called = false;
  const logs = captureConsole();
  try {
    await withKey(undefined, () =>
      withFetch(async () => {
        called = true;
        return new Response('nope', { status: 500 });
      }, async () => {
        const result = await addContactToList(EMAIL, 'Pat', 3, { operation: 'checkoutAddContact' });
        assert.equal(result.ok, false);
        assert.equal(result.status, 0);
        assert.equal(result.message, 'BREVO_API_KEY is missing');
      }),
    );
  } finally {
    logs.restore();
  }
  assert.equal(called, false);
  assert.deepEqual(logs.errors, []);
  assert.deepEqual(logs.warnings, ['[brevo] checkoutAddContact skipped: BREVO_API_KEY is missing']);
});

test('disabled API key logs one structured line and hides the key', async () => {
  const logs = captureConsole();
  let sawKeyHeader = false;
  try {
    await withKey(KEY, () =>
      withFetch(async (_url, init) => {
        const headers = new Headers(init?.headers);
        sawKeyHeader = headers.get('api-key') === KEY;
        return new Response(
          JSON.stringify({ message: 'API Key is not enabled', code: 'unauthorized' }),
          { status: 401, headers: { 'content-type': 'application/json' } },
        );
      }, async () => {
        const result = await sendBrevoEmail(EMAIL, 'Pat', 'Hello', '<p>Hi</p>', 'facebookLeadWelcome');
        assert.equal(result.ok, false);
        assert.equal(result.status, 401);
        assert.equal(result.message, 'API Key is not enabled');
      }),
    );
  } finally {
    logs.restore();
  }
  assert.equal(sawKeyHeader, true);
  assert.deepEqual(logs.warnings, []);
  assert.deepEqual(logs.errors, [
    '[brevo] facebookLeadWelcome failed status=401 message=API Key is not enabled',
  ]);
  assert.equal(logs.errors.join('\n').includes(KEY), false);
  assert.equal(logs.errors.join('\n').includes(EMAIL), false);
});

test('contact already exist is success and is not logged', async () => {
  const logs = captureConsole();
  try {
    await withKey(KEY, () =>
      withFetch(async () => {
        return new Response(JSON.stringify({ message: 'Contact already exist' }), { status: 400 });
      }, async () => {
        const result = await addContactToList(EMAIL, 'Pat', 3, { operation: 'facebookLeadAddContact' });
        assert.equal(result.ok, true);
        assert.equal(result.status, 400);
      }),
    );
  } finally {
    logs.restore();
  }
  assert.deepEqual(logs.errors, []);
  assert.deepEqual(logs.warnings, []);
});

test('thrown network errors log status 0 and mask echoed addresses and keys', async () => {
  const logs = captureConsole();
  try {
    await withKey(KEY, () =>
      withFetch(async () => {
        throw new Error(`connect failed for ${EMAIL} using ${KEY}`);
      }, async () => {
        const result = await addContactToList(EMAIL, 'Pat', 3, { operation: 'freeReportAddContact' });
        assert.equal(result.ok, false);
        assert.equal(result.status, 0);
        assert.equal(result.message.includes(EMAIL), false);
        assert.equal(result.message.includes(KEY), false);
        assert.match(result.message, /p\*\*\*@example\.com/);
        assert.match(result.message, /\[redacted\]/);
      }),
    );
  } finally {
    logs.restore();
  }
  assert.equal(logs.errors.length, 1);
  assert.match(
    logs.errors[0],
    /^\[brevo\] freeReportAddContact failed status=0 message=connect failed for p\*\*\*@example\.com using \[redacted\]$/,
  );
});

test('account check does not return the Brevo account payload', async () => {
  const logs = captureConsole();
  let method = '';
  let url = '';
  try {
    await withKey(KEY, () =>
      withFetch(async (input, init) => {
        url = String(input);
        method = init?.method ?? 'GET';
        return new Response(
          JSON.stringify({ email: 'owner@competitor-review-spy.com', companyName: 'Secret Co' }),
          { status: 200 },
        );
      }, async () => {
        const result = await checkBrevoAccount();
        assert.deepEqual(result, { ok: true, status: 200, message: 'ok' });
      }),
    );
  } finally {
    logs.restore();
  }
  assert.equal(method, 'GET');
  assert.equal(url, 'https://api.brevo.com/v3/account');
  assert.deepEqual(logs.errors, []);
  assert.equal(logs.warnings.length, 0);
});

test('missing list id warns after the key check and does not call Brevo', async () => {
  let called = false;
  const logs = captureConsole();
  try {
    await withKey(KEY, () =>
      withFetch(async () => {
        called = true;
        return new Response('{}', { status: 201 });
      }, async () => {
        const result = await addContactToList(EMAIL, undefined, 0, {
          operation: 'newsletterAddContact',
          attributes: { SOURCE: 'fb-ad' },
        });
        assert.equal(result.ok, false);
        assert.equal(result.message, 'list id is missing');
      }),
    );
  } finally {
    logs.restore();
  }
  assert.equal(called, false);
  assert.deepEqual(logs.warnings, ['[brevo] newsletterAddContact skipped: list id is missing']);
});
