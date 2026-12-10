import { NextRequest, NextResponse } from 'next/server';
import { getServiceSupabase } from '@/lib/supabase';
import { sendBrevoEmail, addContactToList } from '@/lib/brevo';
import { marketingFooterHtml } from '@/lib/email-marketing';
import { paidReportEmails, stopSalesEmails } from '@/lib/email-audience';
import { clampNumber, escapeHtml, isEmail, safeHexColor, sanitizePlain } from '@/lib/security';
import { clientIp, rateLimit, rateLimitResponse } from '@/lib/rate-limit';

const BREVO_LEADS_LIST_ID = 3;
const BASE_URL = 'https://competitor-review-spy.com';

interface SnapshotPayload {
  email: string;
  name?: string;
  business_name: string;
  formatted_address: string;
  total_reviews: number;
  avg_rating: number;
  reviews_per_month: number;
  health_score: number;
  score_label: string;
  score_color: string;
}

function welcomeEmailHtml(p: SnapshotPayload): string {
  const barWidth = Math.round(p.health_score);
  const barColor = safeHexColor(p.score_color);
  const name = escapeHtml(p.name || p.email.split('@')[0]);
  const businessName = escapeHtml(p.business_name);
  const address = escapeHtml(p.formatted_address);
  const scoreLabel = escapeHtml(p.score_label);

  return `<!DOCTYPE html>
<html>
<head><meta charset="utf-8"><title>Your Reputation Snapshot</title></head>
<body style="margin:0;padding:0;background:#080808;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;color:#F5F2EB;">
  <div style="max-width:560px;margin:0 auto;padding:40px 24px;">

    <h1 style="color:#FF3232;font-size:26px;font-weight:800;text-transform:uppercase;letter-spacing:2px;margin:0 0 6px;line-height:1.2">
      Your score: ${p.health_score}/100
    </h1>
    <p style="color:rgba(245,242,235,0.5);font-size:13px;margin:0 0 28px;">${businessName} · ${address}</p>

    <!-- Score bar -->
    <div style="background:#111;border:1px solid rgba(245,242,235,0.1);border-radius:8px;padding:20px 24px;margin-bottom:24px;">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
        <span style="color:#F5F2EB;font-size:14px;font-weight:600;">Reputation Score</span>
        <span style="color:${barColor};font-size:22px;font-weight:800;">${p.health_score}/100, ${scoreLabel}</span>
      </div>
      <div style="background:#1a1a1a;border-radius:6px;height:10px;overflow:hidden;">
        <div style="width:${barWidth}%;height:100%;background:${barColor};border-radius:6px;"></div>
      </div>
    </div>

    <!-- Stats -->
    <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:10px;margin-bottom:24px;">
      <div style="background:#111;border:1px solid rgba(245,242,235,0.1);border-radius:8px;padding:14px;text-align:center;">
        <p style="color:#F5F2EB;font-size:22px;font-weight:800;margin:0;">${p.total_reviews}</p>
        <p style="color:rgba(245,242,235,0.4);font-size:11px;text-transform:uppercase;letter-spacing:1px;margin:4px 0 0;">reviews</p>
      </div>
      <div style="background:#111;border:1px solid rgba(245,242,235,0.1);border-radius:8px;padding:14px;text-align:center;">
        <p style="color:#F5F2EB;font-size:22px;font-weight:800;margin:0;">${p.avg_rating.toFixed(1)}★</p>
        <p style="color:rgba(245,242,235,0.4);font-size:11px;text-transform:uppercase;letter-spacing:1px;margin:4px 0 0;">avg rating</p>
      </div>
      <div style="background:#111;border:1px solid rgba(245,242,235,0.1);border-radius:8px;padding:14px;text-align:center;">
        <p style="color:#F5F2EB;font-size:22px;font-weight:800;margin:0;">${p.reviews_per_month}</p>
        <p style="color:rgba(245,242,235,0.4);font-size:11px;text-transform:uppercase;letter-spacing:1px;margin:4px 0 0;">reviews/mo</p>
      </div>
    </div>

    <!-- What's locked -->
    <div style="background:rgba(255,50,50,0.06);border:1px solid rgba(255,50,50,0.2);border-radius:8px;padding:20px 24px;margin-bottom:24px;">
      <p style="color:#F5F2EB;font-size:15px;font-weight:700;margin:0 0 14px;">What you don't know yet:</p>
      ${[
        "Their star rating and 5-star share vs yours",
        "How many reviews they're getting per month",
        "Their reputation score - and the gap between you",
        "The 3 moves that close the gap fastest in your market",
      ].map(item => `
      <div style="display:flex;gap:10px;margin-bottom:10px;">
        <span style="color:#FF3232;flex-shrink:0;">→</span>
        <p style="color:rgba(245,242,235,0.7);font-size:14px;line-height:1.5;margin:0;">${item}</p>
      </div>`).join('')}
    </div>

    <!-- CTA -->
    <p style="color:rgba(245,242,235,0.6);font-size:14px;line-height:1.7;margin:0 0 16px;">
      The full report pulls your competitor's live Google data and shows you side-by-side exactly where the gap is - and what to do first. One-time $9. 60 seconds to run.
    </p>
    <a href="${BASE_URL}/analyze"
       style="display:block;text-align:center;background:#FF3232;color:#F5F2EB;text-decoration:none;padding:16px 28px;border-radius:6px;font-weight:800;font-size:15px;letter-spacing:1px;text-transform:uppercase;margin-bottom:8px;">
      Get my competitor report - $9 →
    </a>
    <p style="color:rgba(245,242,235,0.3);font-size:12px;text-align:center;margin:0 0 40px;">
      Secure payment via Stripe · One-time charge · No subscription
    </p>

    ${marketingFooterHtml()}
  </div>
</body>
</html>`;
}

export async function POST(req: NextRequest) {
  const limited = rateLimit(`free-report:${clientIp(req)}`, 5, 60_000);
  if (!limited.ok) {
    const blocked = rateLimitResponse(limited.retryAfter);
    return NextResponse.json(blocked.body, { status: blocked.status, headers: blocked.headers });
  }

  let body: SnapshotPayload;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 });
  }

  const email = (body.email ?? '').trim().toLowerCase();
  if (!isEmail(email)) {
    return NextResponse.json({ error: 'Valid email required' }, { status: 400 });
  }

  const name = sanitizePlain(body.name, 80) || email.split('@')[0];
  body.health_score = clampNumber(body.health_score, 0, 100, 0);
  body.total_reviews = clampNumber(body.total_reviews, 0, 1_000_000, 0);
  body.avg_rating = clampNumber(body.avg_rating, 0, 5, 0);
  body.reviews_per_month = clampNumber(body.reviews_per_month, 0, 10_000, 0);
  body.business_name = sanitizePlain(body.business_name, 120);
  body.formatted_address = sanitizePlain(body.formatted_address, 200);
  body.score_label = sanitizePlain(body.score_label, 40);
  const supabase = getServiceSupabase();
  const isBuyer = (await paidReportEmails([email])).has(email);

  // Skip duplicate - return ok silently so the UI still progresses.
  // Buyers still receive the snapshot they asked for, but not the sales rotation.
  const { data: existing } = await supabase
    .from('facebook_leads')
    .select('id')
    .eq('email', email)
    .maybeSingle();

  if (isBuyer) {
    await stopSalesEmails(email);
  }

  if (!existing) {
    let { error: insertError } = await supabase.from('facebook_leads').insert({
      email,
      name,
      source: 'free_report',
      last_scheduled_index: isBuyer ? 8 : 0,
      unsubscribed: isBuyer,
      finished: isBuyer,
    });
    if (insertError) {
      const retry = await supabase.from('facebook_leads').insert({
        email,
        name,
        source: 'free_report',
      });
      insertError = retry.error;
    }
    if (insertError) {
      console.error('free-report lead insert skipped:', insertError.message);
    } else if (isBuyer) {
      await stopSalesEmails(email);
    }
  }

  // Add to Brevo list. Failure is reported and does not block the teaser.
  const contact = await addContactToList(email, name, BREVO_LEADS_LIST_ID, {
    operation: 'freeReportAddContact',
  });

  // Send personalised snapshot welcome email
  const subject = `Your reputation score: ${body.health_score}/100, here is what it means`;
  const snapshotEmail = await sendBrevoEmail(
    email,
    name,
    subject,
    welcomeEmailHtml(body),
    'freeReportWelcome',
  );

  return NextResponse.json({
    ok: true,
    brevo: { contact: contact.ok, email: snapshotEmail.ok },
  });
}
