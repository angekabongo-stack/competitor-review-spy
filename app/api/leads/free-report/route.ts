import { NextRequest, NextResponse } from 'next/server';
import { getServiceSupabase } from '@/lib/supabase';
import { sendBrevoEmail, addContactToList } from '@/lib/brevo';
import { marketingFooterHtml } from '@/lib/email-marketing';
import { paidReportEmails, stopSalesEmails } from '@/lib/email-audience';
import { isOnLeadsDrip } from '@/lib/email-context';
import { applyMergeFields, firstNameFallback, scoreBandLine } from '@/lib/email-merge';
import { clampNumber, escapeHtml, isEmail, safeHexColor, sanitizePlain } from '@/lib/security';
import { clientIp, rateLimit, rateLimitResponse } from '@/lib/rate-limit';

const BREVO_LEADS_LIST_ID = 3;
const BASE_URL = 'https://competitor-review-spy.com';
const FACEBOOK_LAST_INDEX = 6;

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

function welcomeEmailHtml(p: SnapshotPayload, firstName: string): string {
  const barWidth = Math.round(p.health_score);
  const barColor = safeHexColor(p.score_color);
  const businessName = escapeHtml(p.business_name || 'your business');
  const address = escapeHtml(p.formatted_address);
  const scoreLabel = escapeHtml(p.score_label || 'Score');
  const band = escapeHtml(scoreBandLine(p.health_score));

  return applyMergeFields(`<!DOCTYPE html>
<html>
<head><meta charset="utf-8"><title>${businessName}: your review score is ${p.health_score}/100</title></head>
<body style="margin:0;padding:0;background:#080808;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;color:#F5F2EB;">
  <div style="max-width:560px;margin:0 auto;padding:40px 24px;">
    <div style="display:none;max-height:0;overflow:hidden;opacity:0;color:transparent">Here's what it means, and the part the free check can't show you.</div>
    <p style="color:rgba(245,242,235,0.75);font-size:15px;line-height:1.7;margin:0 0 16px;">Hi ${escapeHtml(firstName)},</p>
    <p style="color:rgba(245,242,235,0.75);font-size:15px;line-height:1.7;margin:0 0 20px;">Here's your free snapshot for ${businessName}.</p>
    <h1 style="color:#FF3232;font-size:26px;font-weight:800;text-transform:uppercase;letter-spacing:2px;margin:0 0 6px;line-height:1.2">
      Your Review Health Score: ${p.health_score}/100 (${scoreLabel})
    </h1>
    <p style="color:rgba(245,242,235,0.5);font-size:13px;margin:0 0 28px;">${businessName} · ${address}</p>

    <div style="background:#111;border:1px solid rgba(245,242,235,0.1);border-radius:8px;padding:20px 24px;margin-bottom:24px;">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
        <span style="color:#F5F2EB;font-size:14px;font-weight:600;">Review Health Score</span>
        <span style="color:${barColor};font-size:22px;font-weight:800;">${p.health_score}/100, ${scoreLabel}</span>
      </div>
      <div style="background:#1a1a1a;border-radius:6px;height:10px;overflow:hidden;">
        <div style="width:${barWidth}%;height:100%;background:${barColor};border-radius:6px;"></div>
      </div>
    </div>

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

    <p style="color:rgba(245,242,235,0.75);font-size:15px;line-height:1.7;margin:0 0 16px;">
      <strong>What the score means:</strong> it's one number out of 100, built from your star rating (half the weight), your share of 5-star reviews (a third), and how many reviews you have (the rest). It's a quick way to see how healthy your reviews look to someone checking you out.
    </p>
    <p style="color:rgba(245,242,235,0.75);font-size:15px;line-height:1.7;margin:0 0 16px;">${band}</p>
    <p style="color:rgba(245,242,235,0.75);font-size:15px;line-height:1.7;margin:0 0 16px;">
      <strong>What this free check can't tell you</strong> is how you compare. A 4.4 might be great in your area or behind everyone around you. It depends on who you're up against.
    </p>
    <p style="color:rgba(245,242,235,0.75);font-size:15px;line-height:1.7;margin:0 0 16px;">
      The full report puts you next to up to 3 competitors on rating, review count, monthly pace and 5-star share. It also lists any low-star reviews on your profile that still have no reply, and gives you a short action plan in order of what to do first.
    </p>
    <p style="color:rgba(245,242,235,0.75);font-size:15px;line-height:1.7;margin:0 0 16px;">It's $9, one time. No subscription.</p>
    <a href="${BASE_URL}/analyze"
       style="display:block;text-align:center;background:#FF3232;color:#F5F2EB;text-decoration:none;padding:16px 28px;border-radius:6px;font-weight:800;font-size:15px;letter-spacing:1px;text-transform:uppercase;margin-bottom:8px;">
      Compare me with my competitors
    </a>
    <p style="color:rgba(245,242,235,0.75);font-size:15px;line-height:1.7;margin:16px 0 8px;">
      If anything in your score looks off, just reply and tell me. It comes straight to me.
    </p>
    <p style="color:rgba(245,242,235,0.75);font-size:15px;line-height:1.7;margin:0 0 24px;">
      Angel<br>Founder, Competitor Review Spy
    </p>

    ${marketingFooterHtml()}
  </div>
</body>
</html>`, { first_name: firstName, business_name: p.business_name });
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

  const rawName = sanitizePlain(body.name, 80);
  const name = rawName && !rawName.includes('@') ? rawName : '';
  body.health_score = clampNumber(body.health_score, 0, 100, 0);
  body.total_reviews = clampNumber(body.total_reviews, 0, 1_000_000, 0);
  body.avg_rating = clampNumber(body.avg_rating, 0, 5, 0);
  body.reviews_per_month = clampNumber(body.reviews_per_month, 0, 10_000, 0);
  body.business_name = sanitizePlain(body.business_name, 120);
  body.formatted_address = sanitizePlain(body.formatted_address, 200);
  body.score_label = sanitizePlain(body.score_label, 40);
  const supabase = getServiceSupabase();
  const isBuyer = (await paidReportEmails([email])).has(email);
  const alreadyOnLeadsDrip = await isOnLeadsDrip(email);
  const skipRotation = isBuyer || alreadyOnLeadsDrip;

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
      name: name || null,
      source: 'free_report',
      last_scheduled_index: skipRotation ? FACEBOOK_LAST_INDEX : 0,
      unsubscribed: skipRotation,
      finished: skipRotation,
    });
    if (insertError) {
      const retry = await supabase.from('facebook_leads').insert({
        email,
        name: name || null,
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

  const contact = await addContactToList(email, name || undefined, BREVO_LEADS_LIST_ID, {
    operation: 'freeReportAddContact',
  });

  const firstName = firstNameFallback(name, email);
  const subject = `${body.business_name || 'Your business'}: your review score is ${body.health_score}/100`;
  const snapshotEmail = await sendBrevoEmail(
    email,
    firstName,
    subject,
    welcomeEmailHtml(body, firstName),
    'freeReportWelcome',
  );

  return NextResponse.json({
    ok: true,
    brevo: { contact: contact.ok, email: snapshotEmail.ok },
  });
}
