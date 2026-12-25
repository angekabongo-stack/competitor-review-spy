import { NextRequest, NextResponse } from 'next/server';
import { Resend } from 'resend';
import { getServiceSupabase } from '@/lib/supabase';
import { addContactToList } from '@/lib/brevo';
import { paidReportEmails } from '@/lib/email-audience';
import { isOnFacebookLeadFlow } from '@/lib/email-context';
import { marketingSendFields, personalizeMarketingHtml, resendFromHeader } from '@/lib/email-marketing';
import { applyMergeFields, firstNameFallback } from '@/lib/email-merge';
import { isEmail, sanitizePlain } from '@/lib/security';
import { clientIp, rateLimit, rateLimitResponse } from '@/lib/rate-limit';
import { wrap, h1, p, cta, BASE_URL } from '@/lib/email-sequences/shared';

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
    subject: 'Your free review preview: one link, 10 seconds',
    html: wrap(`
      ${h1('Your free preview')}
      ${p('Hi {{first_name}},')}
      ${p("Thanks for signing up. I'm Angel, and I built Competitor Review Spy so owners can see how their Google reviews stack up against the business ranked above them.")}
      ${p("You asked for a free preview, so here it is. Paste your Google Business link into the free snapshot and you'll get your own Review Health Score out of 100, plus your review count, average rating and new reviews per month. No card, no signup.")}
      ${p("Not sure where to find your link? Search your business on Google Maps, click on it, and copy the address from your browser bar.")}
      ${p("Once you've seen your own numbers, the full $9 report puts them next to up to 3 competitors. But start with the free one.")}
      ${cta('Get my free preview', BASE_URL + '/free-report')}
      ${p("Over the next few weeks I'll send you some practical tips on getting and answering reviews. If you have a question in the meantime, just reply. It comes to me.")}
      ${p('Angel<br>Founder, Competitor Review Spy')}
    `, 'See your own score free, then decide if you want the full comparison.'),
  },
  default: {
    subject: "Welcome. Here's a quick review tip",
    html: wrap(`
      ${h1('Welcome')}
      ${p('Hi {{first_name}},')}
      ${p("Thanks for subscribing. I'm Angel, the founder of Competitor Review Spy, and I'm glad you're here.")}
      ${p("Here's a quick tip.")}
      ${p('<strong>Check three numbers before you change anything.</strong> Your star rating, your total number of reviews, and how many new reviews you get each month. Then look up the same three for the business that shows up above you on Google Maps.')}
      ${p("Most owners only watch their star rating. But if your competitor gets 10 new reviews a month and you get 2, that gap grows every month, even if your rating is higher today.")}
      ${p('Write the numbers down somewhere. Next month, check again. That alone puts you ahead of most of the guesswork.')}
      ${p("If you'd like the comparison done for you, the full report lines up your numbers and up to 3 competitors' side by side.")}
      ${cta('Compare my reviews', BASE_URL + '/analyze')}
      ${p('Angel<br>Founder, Competitor Review Spy')}
    `, 'The three numbers worth checking before anything else.'),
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
    const isBuyer = (await paidReportEmails([normalizedEmail])).has(normalizedEmail);
    const alreadyOnFacebookFlow = await isOnFacebookLeadFlow(normalizedEmail);

    const withFlag = await supabase
      .from('newsletter_subscribers')
      .upsert(
        { email: normalizedEmail, source: resolvedSource, unsubscribed_at: null },
        { onConflict: 'email,source' },
      );
    if (withFlag.error) {
      const { error: dbError } = await supabase
        .from('newsletter_subscribers')
        .upsert({ email: normalizedEmail, source: resolvedSource }, { onConflict: 'email,source' });
      if (dbError) console.warn('newsletter_subscribers upsert:', dbError.message);
    }

    let brevoContact: { ok: boolean } | undefined;
    const salesOptIn = resolvedSource === 'fb-ad' && !isBuyer && !alreadyOnFacebookFlow;
    if (salesOptIn) {
      brevoContact = await addContactToList(normalizedEmail, undefined, leadsListId(), {
        operation: 'newsletterAddContact',
        attributes: { SOURCE: resolvedSource },
      });

      const firstEmailAt = new Date(Date.now() + 2 * 24 * 60 * 60 * 1000);
      await supabase
        .from('email_sequences')
        .upsert(
          {
            email: normalizedEmail,
            list_type: 'leads',
            next_send_at: firstEmailAt.toISOString(),
            unsubscribed: false,
            finished: false,
          },
          { onConflict: 'email,list_type' },
        )
        .then(({ error }) => {
          if (error) console.warn('email_sequences enroll leads:', error.message);
        });
    }

    const template = resolvedSource === 'fb-ad' ? WELCOME_EMAILS['fb-ad'] : WELCOME_EMAILS.default;
    const firstName = firstNameFallback(null, normalizedEmail);
    await resend.emails.send({
      from: resendFromHeader(FROM),
      to: normalizedEmail,
      subject: template.subject,
      html: personalizeMarketingHtml(
        applyMergeFields(template.html, { first_name: firstName }),
        normalizedEmail,
      ),
      ...marketingSendFields(normalizedEmail),
    });

    return NextResponse.json(
      brevoContact ? { ok: true, brevo: { contact: brevoContact.ok } } : { ok: true },
    );
  } catch (err) {
    console.error('newsletter subscribe error:', err);
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}
