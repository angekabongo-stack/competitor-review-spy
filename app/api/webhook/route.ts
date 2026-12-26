import { NextRequest, NextResponse } from 'next/server';
import { getStripe } from '@/lib/stripe';
import { getServiceSupabase } from '@/lib/supabase';
import { fetchPlaceData } from '@/lib/google-places';
import { placeIdsFromMetadata } from '@/lib/place-lookup';
import { deliverReportEmailIfNeeded } from '@/lib/report-email';
import { stopSalesEmails } from '@/lib/email-audience';
import type { AnalysisRecord } from '@/lib/types';

export async function POST(req: NextRequest) {
  const body = await req.text();
  const sig = req.headers.get('stripe-signature');

  if (!sig) {
    return NextResponse.json({ error: 'Missing signature' }, { status: 400 });
  }

  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!webhookSecret) {
    console.error('STRIPE_WEBHOOK_SECRET is not set');
    return NextResponse.json({ error: 'Webhook is not configured' }, { status: 500 });
  }

  const stripe = getStripe();
  const supabase = getServiceSupabase();

  let event;
  try {
    event = stripe.webhooks.constructEvent(
      body,
      sig,
      webhookSecret
    );
  } catch (err) {
    console.error('Webhook signature error:', err);
    return NextResponse.json({ error: 'Invalid signature' }, { status: 400 });
  }

  if (event.type === 'checkout.session.completed') {
    const session = event.data.object;
    if (session.payment_status !== 'paid') {
      return NextResponse.json({ received: true });
    }

    const analysisId = session.metadata?.analysis_id;
    if (!analysisId) return NextResponse.json({ received: true });

    const { data: existing, error: loadError } = await supabase
      .from('analyses')
      .select('*')
      .eq('id', analysisId)
      .single();

    if (loadError || !existing) {
      console.error('Webhook analysis lookup failed');
      return NextResponse.json({ error: 'Analysis not found' }, { status: 500 });
    }

    let record = existing as AnalysisRecord;

    if (record.status === 'pending_payment') {
      const { data: paid, error } = await supabase
        .from('analyses')
        .update({ status: 'paid', stripe_session_id: session.id })
        .eq('id', analysisId)
        .eq('status', 'pending_payment')
        .select()
        .single();

      if (error || !paid) {
        const { data: reloaded } = await supabase
          .from('analyses')
          .select('*')
          .eq('id', analysisId)
          .single();
        if (!reloaded) {
          return NextResponse.json({ error: 'Could not mark analysis paid' }, { status: 500 });
        }
        record = reloaded as AnalysisRecord;
      } else {
        record = paid as AnalysisRecord;
      }
    } else if (!record.stripe_session_id) {
      await supabase
        .from('analyses')
        .update({ stripe_session_id: session.id })
        .eq('id', analysisId);
      record.stripe_session_id = session.id;
    }

    if (record.status === 'email_sent') {
      return NextResponse.json({ received: true });
    }

    if (!record.business_data) {
      const lookup = placeIdsFromMetadata(session.metadata);
      const [businessData, ...competitorsData] = await Promise.all([
        fetchPlaceData(record.business_url, {
          placeId: lookup.businessPlaceId,
          city: lookup.city,
        }),
        ...record.competitor_urls.map((u: string, index: number) =>
          fetchPlaceData(u, {
            placeId: lookup.competitorPlaceIds[index],
            city: lookup.city,
          }),
        ),
      ]);

      const filteredCompetitors = competitorsData.filter(Boolean);

      if (!businessData) {
        console.error('Webhook could not fetch business data');
        return NextResponse.json({ error: 'Business data unavailable' }, { status: 500 });
      }

      const { error: dataError } = await supabase
        .from('analyses')
        .update({
          business_data: businessData,
          competitors_data: filteredCompetitors,
          status: 'data_fetched',
        })
        .eq('id', analysisId)
        .in('status', ['paid', 'data_fetched']);

      if (dataError) {
        console.error('Webhook data persist failed:', dataError.message);
        return NextResponse.json({ error: 'Could not save analysis data' }, { status: 500 });
      }
    }

    if (record.email) {
      await stopSalesEmails(record.email);
    }

    const reviewReplyOptIn =
      Boolean(record.reviewreply_opt_in) || session.metadata?.reviewreply_opt_in === 'true';
    const emailed = await deliverReportEmailIfNeeded(analysisId, reviewReplyOptIn);
    if (!emailed) {
      return NextResponse.json({ error: 'Report email was not sent' }, { status: 500 });
    }
  }

  return NextResponse.json({ received: true });
}
