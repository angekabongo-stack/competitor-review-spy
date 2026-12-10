import { marketingSendFields, personalizeMarketingHtml } from './email-marketing';

const BREVO_FROM_EMAIL = 'hello@competitor-review-spy.com';
const BREVO_FROM_NAME = 'Competitor Review Spy';
const BREVO_TIMEOUT_MS = 8_000;

export type BrevoResult = {
  ok: boolean;
  status: number;
  message: string;
};

type ContactOptions = {
  operation?: string;
  attributes?: Record<string, string>;
};

/**
 * Auth, rate-limit, server, and network failures can succeed on a later attempt.
 * Other 4xx responses are permanent for that recipient.
 */
export function brevoFailureLeavesPending(status: number): boolean {
  return status === 0 || status === 401 || status === 403 || status === 408 || status === 429 || status >= 500;
}

export async function addContactToList(
  email: string,
  name: string | undefined,
  listId: number,
  options?: ContactOptions,
): Promise<BrevoResult> {
  const operation = operationName(options?.operation, 'addContact');
  try {
    const missing = missingApiKey(operation);
    if (missing) return missing;
    if (!Number.isInteger(listId) || listId <= 0) {
      console.warn(`[brevo] ${operation} skipped: list id is missing`);
      return { ok: false, status: 0, message: 'list id is missing' };
    }

    const attributes: Record<string, string> = {};
    const firstName = name?.trim();
    if (firstName) attributes.FIRSTNAME = firstName;
    for (const [key, value] of Object.entries(options?.attributes ?? {})) {
      if (!/^[A-Z][A-Z0-9_]{0,30}$/.test(key)) continue;
      const clean = value.trim().slice(0, 200);
      if (clean) attributes[key] = clean;
    }

    return await brevoRequest(
      operation,
      '/contacts',
      {
        method: 'POST',
        body: JSON.stringify({
          email,
          listIds: [listId],
          updateEnabled: true,
          ...(Object.keys(attributes).length ? { attributes } : {}),
        }),
      },
      true,
    );
  } catch (err) {
    return thrownResult(operation, err);
  }
}

export async function sendBrevoEmail(
  to: string,
  toName: string,
  subject: string,
  htmlContent: string,
  operation?: string,
  options?: { marketing?: boolean },
): Promise<BrevoResult> {
  const name = operationName(operation, 'sendEmail');
  try {
    const displayName = toName.trim() || to.split('@')[0] || to;
    const marketing = options?.marketing !== false;
    const html = marketing ? personalizeMarketingHtml(htmlContent, to) : htmlContent;
    const extra = marketing ? marketingSendFields(to) : {};
    return await brevoRequest(name, '/smtp/email', {
      method: 'POST',
      body: JSON.stringify({
        sender: { name: BREVO_FROM_NAME, email: BREVO_FROM_EMAIL },
        to: [{ email: to, name: displayName }],
        subject,
        htmlContent: html,
        ...(extra.reply_to ? { replyTo: { email: extra.reply_to } } : {}),
        ...(extra.headers ? { headers: extra.headers } : {}),
      }),
    });
  } catch (err) {
    return thrownResult(name, err);
  }
}

export async function sendWelcomeEmail(to: string, name?: string): Promise<BrevoResult> {
  const displayName = name?.trim() || to.split('@')[0] || to;
  return sendBrevoEmail(
    to,
    displayName,
    'Welcome to Competitor Review Spy - your report is on its way',
    welcomeEmailHtml(displayName),
    'purchaseWelcomeEmail',
    { marketing: false },
  );
}

/** Confirms the key with Brevo's account endpoint. Does not create contacts or send mail. */
export async function checkBrevoAccount(): Promise<BrevoResult> {
  try {
    return await brevoRequest('accountCheck', '/account', { method: 'GET' });
  } catch (err) {
    return thrownResult('accountCheck', err);
  }
}

function operationName(value: string | undefined, fallback: string): string {
  const cleaned = (value || fallback).replace(/[^A-Za-z0-9_-]/g, '').slice(0, 48);
  return cleaned || fallback;
}

function missingApiKey(operation: string): BrevoResult | null {
  if (process.env.BREVO_API_KEY) return null;
  console.warn(`[brevo] ${operation} skipped: BREVO_API_KEY is missing`);
  return { ok: false, status: 0, message: 'BREVO_API_KEY is missing' };
}

function thrownResult(operation: string, err: unknown): BrevoResult {
  const raw = err instanceof Error ? err.message : 'request failed';
  const safe = sanitizeBrevoMessage(raw, process.env.BREVO_API_KEY);
  console.error(`[brevo] ${operation} failed status=0 message=${safe}`);
  return { ok: false, status: 0, message: safe };
}

async function brevoRequest(
  operation: string,
  path: string,
  init: { method: string; body?: string },
  duplicateContactIsOk = false,
): Promise<BrevoResult> {
  const missing = missingApiKey(operation);
  if (missing) return missing;

  const apiKey = process.env.BREVO_API_KEY as string;
  try {
    const res = await fetch(`https://api.brevo.com/v3${path}`, {
      method: init.method,
      redirect: 'manual',
      cache: 'no-store',
      signal: AbortSignal.timeout(BREVO_TIMEOUT_MS),
      headers: {
        'api-key': apiKey,
        accept: 'application/json',
        ...(init.body ? { 'content-type': 'application/json' } : {}),
      },
      body: init.body,
    });

    if (res.ok) {
      await res.text().catch(() => '');
      return { ok: true, status: res.status, message: 'ok' };
    }

    const parsed = await readBrevoError(res);
    if (duplicateContactIsOk && isExistingContact(res.status, parsed.message)) {
      return { ok: true, status: res.status, message: 'contact already exists' };
    }

    const safe = sanitizeBrevoMessage(parsed.message, apiKey);
    console.error(`[brevo] ${operation} failed status=${res.status} message=${safe}`);
    return { ok: false, status: res.status, message: safe };
  } catch (err) {
    return thrownResult(operation, err);
  }
}

async function readBrevoError(res: Response): Promise<{ message: string }> {
  const text = await res.text();
  if (!text) return { message: res.statusText || 'request failed' };
  try {
    const parsed = JSON.parse(text) as { message?: unknown };
    if (typeof parsed.message === 'string' && parsed.message.trim()) {
      return { message: parsed.message };
    }
  } catch {
    // Brevo sometimes returns a plain-text body.
  }
  return { message: text };
}

function isExistingContact(status: number, message: string): boolean {
  return status === 400 && message.includes('Contact already exist');
}

function sanitizeBrevoMessage(message: string, apiKey: string | undefined): string {
  let out = message.replace(/[\u0000-\u001F\u007F]+/g, ' ').trim();
  if (apiKey && apiKey.length >= 8) out = out.split(apiKey).join('[redacted]');
  out = out.replace(/xkeysib-[A-Za-z0-9_-]+/gi, '[redacted]');
  out = out.replace(
    /([A-Za-z0-9._%+-])[A-Za-z0-9._%+-]*@([A-Za-z0-9.-]+\.[A-Za-z]{2,})/g,
    '$1***@$2',
  );
  if (!out) return 'unknown error';
  return out.length > 240 ? out.slice(0, 240) : out;
}

function welcomeEmailHtml(name: string): string {
  return `<!DOCTYPE html>
<html>
<head><meta charset="utf-8"><title>Welcome to Competitor Review Spy</title></head>
<body style="margin:0;padding:0;background:#080808;font-family:'DM Sans',Arial,sans-serif;color:#F5F2EB;">
  <div style="max-width:640px;margin:0 auto;padding:40px 24px;">
    <h1 style="font-size:28px;letter-spacing:2px;text-transform:uppercase;color:#FF3232;margin:0 0 8px;">
      Welcome, ${name}.
    </h1>
    <p style="color:rgba(245,242,235,0.7);margin:0 0 28px;font-size:15px;line-height:1.7;">
      Your account is live and your competitor report is being generated now. It will arrive in your inbox within minutes.
    </p>

    <div style="background:#111;border:1px solid rgba(245,242,235,0.12);border-radius:8px;padding:24px;margin-bottom:32px;">
      <h2 style="color:#F5F2EB;margin:0 0 16px;font-size:16px;text-transform:uppercase;letter-spacing:1px;">What happens next</h2>
      <ol style="color:rgba(245,242,235,0.7);margin:0;padding:0 0 0 20px;font-size:14px;line-height:2.2;">
        <li>Your Google review report arrives by email in minutes</li>
        <li>Log in to your dashboard to view all reports</li>
        <li>Use the gap analysis to prioritise what to fix first</li>
      </ol>
    </div>

    <a href="https://competitor-review-spy.com/login"
       style="display:inline-block;background:#FF3232;color:#F5F2EB;text-decoration:none;padding:14px 28px;border-radius:6px;font-weight:700;font-size:13px;letter-spacing:1px;text-transform:uppercase;">
      Go to Dashboard →
    </a>

    <p style="color:rgba(245,242,235,0.3);font-size:12px;margin-top:40px;">
      © ${new Date().getFullYear()} Competitor Review Spy · competitor-review-spy.com
    </p>
  </div>
</body>
</html>`;
}
