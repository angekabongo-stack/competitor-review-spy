import { NextRequest, NextResponse } from 'next/server';
import { checkBrevoAccount } from '@/lib/brevo';
import { headerSecretAuthorized } from '@/lib/security';
import { clientIp, rateLimit, rateLimitResponse } from '@/lib/rate-limit';

/**
 * Confirms the Brevo key is accepted. Does not create contacts or send mail.
 * Same admin header as the blog editor: x-admin-password.
 */
export async function GET(req: NextRequest) {
  const limited = rateLimit(`admin-brevo:${clientIp(req)}`, 10, 60_000);
  if (!limited.ok) {
    const blocked = rateLimitResponse(limited.retryAfter);
    return NextResponse.json(blocked.body, { status: blocked.status, headers: blocked.headers });
  }
  if (!headerSecretAuthorized(req.headers.get('x-admin-password'), 'ADMIN_PASSWORD')) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const result = await checkBrevoAccount();
  return NextResponse.json({
    ok: result.ok,
    status: result.status,
    message: result.message,
  });
}
