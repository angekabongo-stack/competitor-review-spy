import { NextRequest, NextResponse } from 'next/server';
import { getStripe, previewLiveCheckoutError } from '@/lib/stripe';
import { getServiceSupabase } from '@/lib/supabase';
import { createSupabaseServerClient } from '@/lib/supabase-server';
import { addContactToList } from '@/lib/brevo';
import type { CheckoutPayload } from '@/lib/types';
import { isEmail, isHttpUrl, safeAppBaseUrl, sanitizePlain } from '@/lib/security';
import { clientIp, rateLimit, rateLimitResponse } from '@/lib/rate-limit';

const BREVO_LEADS_LIST_ID = 3;

async function signedInUserId(): Promise<string | null> {
  try {
    const authClient = createSupabaseServerClient();
    const { data } = await authClient.auth.getUser();
    return data.user?.id ?? null;
  } catch {
    return null;
  }
}

export async function POST(req: NextRequest) {
  const limited = rateLimit(`checkout:${clientIp(req)}`, 8, 60_000);
  if (!limited.ok) {
    const blocked = rateLimitResponse(limited.retryAfter);
    return NextResponse.json(blocked.body, { status: blocked.status, headers: blocked.headers });
  }

  try {
    const body = (await req.json()) as CheckoutPayload;
    const business_url = (body.business_url ?? '').trim();
    const email = (body.email ?? '').trim().toLowerCase();
    const industry = sanitizePlain(body.industry ?? '', 80);
    const competitor_urls = Array.isArray(body.competitor_urls)
      ? body.competitor_urls.map((url) => String(url).trim()).filter(Boolean).slice(0, 3)
      : [];

    if (!isHttpUrl(business_url) || !isEmail(email) || competitor_urls.length === 0) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }
    if (competitor_urls.some((url) => !isHttpUrl(url))) {
      return NextResponse.json({ error: 'Competitor URLs must be valid http(s) links' }, { status: 400 });
    }

    const liveKeyOnPreview = previewLiveCheckoutError();
    if (liveKeyOnPreview) {
      return NextResponse.json({ error: liveKeyOnPreview }, { status: 403 });
    }

    // Capture the lead in Brevo before Stripe, including people who abandon checkout.
    // A Brevo failure is logged and reported. It must not block the Checkout session.
    const brevoContact = addContactToList(
      email,
      email.split('@')[0],
      BREVO_LEADS_LIST_ID,
      { operation: 'checkoutAddContact' },
    ).catch(() => {
      console.error('[brevo] checkoutAddContact failed status=0 message=request failed');
      return { ok: false, status: 0, message: 'request failed' };
    });

    // Only attach a user id from the signed-in session. Never trust one from the body.
    // If analyses.user_id does not exist yet, retry without it so checkout still starts.
    const user_id = await signedInUserId();
    const supabase = getServiceSupabase();
    const row = {
      email,
      industry,
      business_url,
      competitor_urls,
      status: 'pending_payment',
    };

    let record: { id: string } | null = null;
    let dbError: { message: string } | null = null;

    if (user_id) {
      const first = await supabase
        .from('analyses')
        .insert({ ...row, user_id })
        .select('id')
        .single();
      record = first.data;
      dbError = first.error;
      if (dbError || !record) {
        console.warn('analyses insert with user_id failed, retrying without it:', dbError?.message);
        const retry = await supabase.from('analyses').insert(row).select('id').single();
        record = retry.data;
        dbError = retry.error;
      }
    } else {
      const first = await supabase.from('analyses').insert(row).select('id').single();
      record = first.data;
      dbError = first.error;
    }

    if (dbError || !record) {
      console.error('Supabase insert error:', dbError);
      return NextResponse.json({ error: 'Database error' }, { status: 500 });
    }

    const baseUrl = safeAppBaseUrl(req);
    const stripe = getStripe();

    const session = await stripe.checkout.sessions.create({
      mode: 'payment',
      line_items: [
        {
          price_data: {
            currency: 'usd',
            product_data: {
              name: 'Competitor Review Spy Report',
              description:
                'Full Google review analysis vs. up to 3 competitors: ratings, review volume, velocity, and 5-star rate.',
            },
            unit_amount: 900,
          },
          quantity: 1,
        },
      ],
      metadata: { analysis_id: record.id },
      customer_email: email,
      success_url: `${baseUrl}/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${baseUrl}/analyze`,
    });

    const contact = await brevoContact;
    return NextResponse.json({ checkoutUrl: session.url, brevo: { contact: contact.ok } });
  } catch (err) {
    console.error('create-checkout error:', err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
