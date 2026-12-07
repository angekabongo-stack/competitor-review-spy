import { NextRequest, NextResponse } from 'next/server';
import { Resend } from 'resend';
import { getServiceSupabase } from '@/lib/supabase';
import { addContactToList } from '@/lib/brevo';
import { isEmail, sanitizePlain } from '@/lib/security';
import { clientIp, rateLimit, rateLimitResponse } from '@/lib/rate-limit';

const FROM = process.env.RESEND_FROM_EMAIL ?? 'noreply@competitor-review-spy.com';

function getResend(): Resend {
  const key = process.env.RESEND_API_KEY;
  if (!key) throw new Error('RESEND_API_KEY must be set');
  return new Resend(key);
}

function leadsListId(): number {
  const raw = (process.env.BREVO_LEADS_LIST_ID ?? '').trim();
  if (!/^[1-9]\d*$/.test(raw)) return 0;
  const id = Number(raw);
  return Number.isSafeInteger(id) ? id : 0;
}

const WELCOME_EMAILS: Record<string, { subject: string; html: string }> = {
  'fb-ad': {
    subject: 'Your free Google review preview is inside',
    html: `
      <div style="font-family:sans-serif;max-width:560px;margin:0 auto;padding:40px 24px;background:#080808;color:#F5F2EB">
        <h1 style="color:#FF3232;font-size:28px;text-transform:uppercase;letter-spacing:2px;margin:0 0 8px">Here's your preview.</h1>
        <p style="color:rgba(245,242,235,0.7);margin:0 0 24px">The average business takes 2.7 days to respond to a Google review. Their competitor? 4 hours.</p>
        <h2 style="color:#F5F2EB;font-size:18px;margin:0 0 12px">What the data actually shows:</h2>
        <ul style="color:rgba(245,242,235,0.7);line-height:2;padding-left:20px;margin:0 0 24px">
          <li>68% of businesses never respond to negative reviews</li>
          <li>Review count, star rating, and monthly velocity are the gaps you can measure today</li>
          <li>Responding in 4 hours makes a negative review 3x more likely to get upgraded</li>
        </ul>
        <p style="color:rgba(245,242,235,0.7);line-height:1.7;margin:0 0 24px">
          You don't have to guess where you stand vs your top competitor.<br><br>
          For $9, you get a full side-by-side breakdown: review count, star rating, monthly velocity, and 5-star share. Live Google data. No guessing.
        </p>
        <a href="https://competitor-review-spy.com/analyze" style="display:inline-block;background:#FF3232;color:white;text-decoration:none;padding:14px 28px;border-radius:6px;font-weight:700;font-size:14px;text-transform:uppercase;letter-spacing:1px">
          Get my $9 competitor report →
        </a>
        <p style="color:rgba(245,242,235,0.3);font-size:11px;margin-top:32px">
          Unsubscribe anytime - reply "unsubscribe" to this email.
        </p>
      </div>`,
  },
  default: {
    subject: 'Your first review tip is inside 📊',
    html: `
      <div style="font-family:sans-serif;max-width:560px;margin:0 auto;padding:40px 24px;background:#080808;color:#F5F2EB">
        <h1 style="color:#FF3232;font-size:28px;text-transform:uppercase;letter-spacing:2px;margin:0 0 8px">Welcome!</h1>
        <p style="color:rgba(245,242,235,0.7);margin:0 0 24px">Thanks for subscribing to Competitor Review Spy tips.</p>
        <h2 style="color:#F5F2EB;font-size:18px;margin:0 0 12px">Your first tip: Rating and review volume are the gap you can see</h2>
        <p style="color:rgba(245,242,235,0.7);line-height:1.7;margin:0 0 24px">
          Most owners know their own star rating. Fewer know how that rating, review count, and monthly pace compare with the business ranked above them.<br><br>
          Start with those three numbers. They come from live Google data, and they show where to ask for reviews first.
        </p>
        <a href="https://competitor-review-spy.com/analyze" style="display:inline-block;background:#FF3232;color:white;text-decoration:none;padding:12px 24px;border-radius:6px;font-weight:700;font-size:14px;text-transform:uppercase;letter-spacing:1px">
          Compare your reviews to competitors →
        </a>
        <p style="color:rgba(245,242,235,0.3);font-size:11px;margin-top:32px">
          Unsubscribe anytime - reply "unsubscribe" to this email.
        </p>
      </div>`,
  },
};

export async function POST(req: NextRequest) {
  const limited = rateLimit(`newsletter:${clientIp(req)}`, 5, 60_000);
  if (!limited.ok) {
    const blocked = rateLimitResponse(limited.retryAfter);
    return NextResponse.json(blocked.body, { status: blocked.status, headers: blocked.headers });
  }

  try {
    const { email, source } = await req.json();
    if (!isEmail(String(email ?? '').trim().toLowerCase())) {
      return NextResponse.json({ error: 'Invalid email' }, { status: 400 });
    }
    const normalizedEmail = String(email).trim().toLowerCase();
    const resolvedSource = sanitizePlain(source ?? 'crs-blog', 40) || 'crs-blog';
    const supabase = getServiceSupabase();
    const resend = getResend();

    // Store in Supabase - non-fatal if table missing or duplicate
    const { error: dbError } = await supabase
      .from('newsletter_subscribers')
      .upsert({ email: normalizedEmail, source: resolvedSource }, { onConflict: 'email,source' });
    if (dbError) console.warn('newsletter_subscribers upsert:', dbError.message);

    // Add to Brevo for fb-ad leads so Brevo automation sequences can take over.
    // A Brevo failure still lets the Resend welcome email send.
    let brevoContact: { ok: boolean } | undefined;
    if (resolvedSource === 'fb-ad') {
      brevoContact = await addContactToList(normalizedEmail, undefined, leadsListId(), {
        operation: 'newsletterAddContact',
        attributes: { SOURCE: resolvedSource },
      });

      // Enroll in 60-day leads drip sequence - first email sends on day 2
      const firstEmailAt = new Date(Date.now() + 2 * 24 * 60 * 60 * 1000);
      await supabase
        .from('email_sequences')
        .upsert(
          { email: normalizedEmail, list_type: 'leads', next_send_at: firstEmailAt.toISOString() },
          { onConflict: 'email,list_type' }
        )
        .then(({ error }) => {
          if (error) console.warn('email_sequences enroll leads:', error.message);
        });
    }

    const { subject, html } = WELCOME_EMAILS[resolvedSource] ?? WELCOME_EMAILS.default;
    await resend.emails.send({ from: `ReviewReply AI <${FROM}>`, to: normalizedEmail, subject, html });

    return NextResponse.json(
      brevoContact ? { ok: true, brevo: { contact: brevoContact.ok } } : { ok: true },
    );
  } catch (err) {
    console.error('newsletter subscribe error:', err);
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}
