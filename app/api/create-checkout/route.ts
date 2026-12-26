import { NextRequest, NextResponse } from 'next/server';
import { getStripe, previewLiveCheckoutError } from '@/lib/stripe';
import { getServiceSupabase } from '@/lib/supabase';
import { createSupabaseServerClient } from '@/lib/supabase-server';
import { addContactToList } from '@/lib/brevo';
import type { CheckoutPayload } from '@/lib/types';
import { isEmail, safeAppBaseUrl, sanitizePlain } from '@/lib/security';
import { isBusinessLookupValue, normalizePlaceId } from '@/lib/google-places';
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

    if (!isBusinessLookupValue(business_url) || !isEmail(email) || competitor_urls.length === 0) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }
    if (competitor_urls.some((url) => !isBusinessLookupValue(url))) {
      return NextResponse.json({ error: 'Each competitor needs a business name or Google listing' }, { status: 400 });
    }

    const city = sanitizePlain(body.city ?? '', 80);
    const businessPlaceId = normalizePlaceId(body.businessPlaceId) ?? '';
    const competitorPlaceIds = Array.isArray(body.competitorPlaceIds)
      ? body.competitorPlaceIds.map((id) => normalizePlaceId(String(id)) ?? '').slice(0, 3)
      : [];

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
    const reviewreply_opt_in = body.reviewreply_opt_in === true;
    const row = {
      email,
      industry,
      business_url,
      competitor_urls,
      status: 'pending_payment',
    };

    let record: { id: string } | null = null;
    let dbError: { message: string } | null = null;

    const insertAttempts = [
      user_id ? { ...row, user_id, reviewreply_opt_in } : { ...row, reviewreply_opt_in },
      user_id ? { ...row, user_id } : row,
      row,
    ];

    for (const attempt of insertAttempts) {
      const result = await supabase.from('analyses').insert(attempt).select('id').single();
      record = result.data;
      dbError = result.error;
      if (record && !dbError) break;
      console.warn('analyses insert retry:', dbError?.message);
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
      metadata: {
        analysis_id: record.id,
        reviewreply_opt_in: reviewreply_opt_in ? 'true' : 'false',
        city,
        business_place_id: businessPlaceId,
        competitor_place_ids: JSON.stringify(competitorPlaceIds),
      },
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
