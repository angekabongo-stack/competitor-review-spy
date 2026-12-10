import { NextRequest, NextResponse } from 'next/server';
import { getStripe } from '@/lib/stripe';
import { getServiceSupabase } from '@/lib/supabase';
import { fetchPlaceData } from '@/lib/google-places';
import { sendResultsEmail } from '@/lib/resend';
import { sendWelcomeEmail } from '@/lib/brevo';
import { enrollBuyerDrip, stopSalesEmails } from '@/lib/email-audience';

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

  let brevoWelcome: boolean | undefined;

  if (event.type === 'checkout.session.completed') {
    const session = event.data.object;
    const analysisId = session.metadata?.analysis_id;
    if (!analysisId) return NextResponse.json({ received: true });

    // Mark as paid
    const { data: record, error } = await supabase
      .from('analyses')
      .update({ status: 'paid', stripe_session_id: session.id })
      .eq('id', analysisId)
      .eq('status', 'pending_payment') // atomic guard - only update once
      .select()
      .single();

    if (error || !record) {
      // Already processed or error; skip silently
      return NextResponse.json({ received: true });
    }

    // Fetch Google Places data
    const [businessData, ...competitorsData] = await Promise.all([
      fetchPlaceData(record.business_url),
      ...record.competitor_urls.map((u: string) => fetchPlaceData(u)),
    ]);

    const filteredCompetitors = competitorsData.filter(Boolean);

    await supabase
      .from('analyses')
      .update({
        business_data: businessData,
        competitors_data: filteredCompetitors,
        status: 'data_fetched',
      })
      .eq('id', analysisId);

    // Send report emails + welcome email (via Brevo).
    // A Brevo failure must not fail the webhook, or Stripe will retry the payment.
    if (businessData) {
      const userName: string | undefined = record.user_id
        ? (await supabase.auth.admin.getUserById(record.user_id))
            .data?.user?.user_metadata?.name
        : undefined;

      const [, welcome] = await Promise.all([
        sendResultsEmail(record.email, businessData, filteredCompetitors),
        sendWelcomeEmail(record.email, userName),
      ]);
      brevoWelcome = welcome.ok;

      await supabase
        .from('analyses')
        .update({ status: 'email_sent' })
        .eq('id', analysisId);
    }

    // Buyers leave sales sequences. The buyers drip (including the day-2 follow-up) still runs.
    await stopSalesEmails(record.email);
    await enrollBuyerDrip(record.email);
  }

  return NextResponse.json(
    brevoWelcome === undefined
      ? { received: true }
      : { received: true, brevo: { welcome: brevoWelcome } },
  );
}
