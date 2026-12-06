import { Resend } from 'resend';
import type { BusinessAnalysis } from './types';
import { escapeHtml, sanitizePlain } from './security';
import {
  calcHealthScore,
  healthScoreLabel,
  calcCompetitiveRanks,
  getUnansweredNegative,
  calcCatchUp,
  calcRevenueImpact,
  buildActionPlan,
  rankLabel,
  rankColor,
} from './report-helpers';

const FROM = process.env.RESEND_FROM_EMAIL ?? 'noreply@competitor-review-spy.com';

function getResend(): Resend {
  const key = process.env.RESEND_API_KEY;
  if (!key) throw new Error('RESEND_API_KEY must be set');
  return new Resend(key);
}

// ─── Main report email ────────────────────────────────────────────────────────
function resultsEmailHtml(
  business: BusinessAnalysis,
  competitors: BusinessAnalysis[]
): string {
  const score      = calcHealthScore(business);
  const scoreInfo  = healthScoreLabel(score);
  const ranks      = calcCompetitiveRanks(business, competitors);
  const catchUp    = calcCatchUp(business);
  const impact     = calcRevenueImpact(business);
  const actions    = buildActionPlan(business, competitors);
  const unanswered = getUnansweredNegative(business);
  const topScore   = Math.max(...competitors.map(c => calcHealthScore(c)));

  // Comparison table rows
  const compRows = competitors.map(c => {
    const cScore = calcHealthScore(c);
    return `
    <tr style="border-bottom:1px solid #1e1e1e;">
      <td style="padding:13px 16px;color:#F5F2EB;font-weight:600;font-size:13px;">${escapeHtml(c.name)}</td>
      <td style="padding:13px 16px;text-align:center;">
        <span style="color:#3ECF8E;font-weight:700;font-size:15px;">${cScore}</span>
        <span style="color:rgba(245,242,235,0.4);font-size:11px;">/100</span>
      </td>
      <td style="padding:13px 16px;color:rgba(245,242,235,0.6);text-align:center;font-size:13px;">${c.total_reviews.toLocaleString()}</td>
      <td style="padding:13px 16px;color:rgba(245,242,235,0.6);text-align:center;font-size:13px;">${c.avg_rating.toFixed(1)}★</td>
      <td style="padding:13px 16px;text-align:center;">
        <span style="color:${c.response_rate >= 70 ? '#3ECF8E' : c.response_rate >= 40 ? '#facc15' : '#FF3232'};font-weight:700;font-size:13px;">${c.response_rate}%</span>
      </td>
      <td style="padding:13px 16px;color:rgba(245,242,235,0.6);text-align:center;font-size:13px;">${c.five_star_rate}%</td>
    </tr>`;
  }).join('');

  // Rank pills
  const rankPill = (rank: number, total: number, label: string) => `
    <td style="padding:10px 12px;text-align:center;">
      <div style="font-size:10px;color:rgba(245,242,235,0.4);text-transform:uppercase;letter-spacing:1px;margin-bottom:4px;">${label}</div>
      <div style="font-size:14px;font-weight:700;color:${rankColor(rank, total)};">${rankLabel(rank, total)}</div>
    </td>`;

  // Unanswered negative reviews block
  const unansweredBlock = unanswered.length > 0 ? `
    <div style="margin-bottom:32px;">
      <div style="display:flex;align-items:center;gap:10px;margin-bottom:14px;">
        <div style="width:10px;height:10px;border-radius:50%;background:#FF3232;"></div>
        <h3 style="margin:0;font-size:12px;color:#FF3232;text-transform:uppercase;letter-spacing:2px;font-weight:700;">
          ${unanswered.length} Unanswered Negative Review${unanswered.length > 1 ? 's' : ''}: costing you customers now
        </h3>
      </div>
      ${unanswered.map(r => `
        <div style="background:#1a0000;border:1px solid rgba(255,50,50,0.25);border-left:3px solid #FF3232;border-radius:8px;padding:14px 16px;margin-bottom:8px;">
          <div style="display:flex;justify-content:space-between;margin-bottom:6px;">
            <span style="color:#facc15;font-size:13px;">${'★'.repeat(r.rating)}${'☆'.repeat(5 - r.rating)}</span>
            <span style="color:rgba(245,242,235,0.35);font-size:11px;">${r.relative_time_description} · No response</span>
          </div>
          <p style="margin:0;color:rgba(245,242,235,0.7);font-size:13px;line-height:1.6;font-style:italic;">"${r.text ? escapeHtml(r.text.slice(0, 180)) + (r.text.length > 180 ? '…' : '') : 'No text provided.'}"</p>
          <p style="margin:6px 0 0;color:rgba(245,242,235,0.35);font-size:11px;">${escapeHtml(r.author_name)}</p>
        </div>`).join('')}
      <p style="color:rgba(245,242,235,0.5);font-size:12px;margin:10px 0 0;line-height:1.6;">
        Every future customer who reads these reviews also sees your silence. A professional reply - even two sentences - turns a liability into proof that you care.
      </p>
    </div>` : '';

  // Action plan
  const urgencyColor: Record<string, string> = {
    critical: '#FF3232',
    high: '#facc15',
    medium: '#3ECF8E',
  };

  const actionRows = actions.map((a, i) => `
    <div style="display:flex;gap:14px;margin-bottom:16px;">
      <div style="flex-shrink:0;width:28px;height:28px;border-radius:50%;background:${urgencyColor[a.urgency]};display:flex;align-items:center;justify-content:center;font-weight:700;font-size:13px;color:#080808;line-height:28px;text-align:center;">${i + 1}</div>
      <div style="flex:1;">
        <div style="display:flex;align-items:center;gap:8px;margin-bottom:4px;">
          <span style="color:#F5F2EB;font-weight:700;font-size:14px;">${a.title}</span>
          <span style="background:rgba(245,242,235,0.08);color:rgba(245,242,235,0.5);font-size:10px;padding:2px 7px;border-radius:4px;text-transform:uppercase;letter-spacing:0.5px;">${a.timeframe}</span>
        </div>
        <p style="margin:0;color:rgba(245,242,235,0.65);font-size:13px;line-height:1.65;">${a.body}</p>
      </div>
    </div>`).join('');

  return `<!DOCTYPE html>
<html>
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Your Competitor Review Report: ${escapeHtml(business.name)}</title></head>
<body style="margin:0;padding:0;background:#080808;font-family:'DM Sans',Arial,sans-serif;color:#F5F2EB;">
<div style="max-width:640px;margin:0 auto;padding:40px 20px;">

  <!-- Header -->
  <div style="margin-bottom:32px;">
    <p style="margin:0 0 4px;font-size:11px;color:rgba(245,242,235,0.4);text-transform:uppercase;letter-spacing:2px;">Competitor Review Spy</p>
    <h1 style="margin:0 0 6px;font-size:26px;font-weight:800;color:#F5F2EB;letter-spacing:-0.3px;">Your Review Intelligence Report</h1>
    <p style="margin:0;color:rgba(245,242,235,0.5);font-size:13px;">${escapeHtml(business.name)} · ${escapeHtml(business.formatted_address)}</p>
  </div>

  <!-- ① HEALTH SCORE -->
  <div style="background:linear-gradient(135deg,#111 0%,#1a1a1a 100%);border:1px solid rgba(245,242,235,0.1);border-radius:12px;padding:24px;margin-bottom:20px;">
    <p style="margin:0 0 16px;font-size:11px;color:rgba(245,242,235,0.4);text-transform:uppercase;letter-spacing:2px;">Review Health Score</p>
    <div style="display:flex;align-items:flex-end;gap:16px;margin-bottom:16px;">
      <div>
        <span style="font-size:60px;font-weight:800;color:${scoreInfo.hexColor};line-height:1;">${score}</span>
        <span style="font-size:22px;color:rgba(245,242,235,0.3);">/100</span>
      </div>
      <div style="padding-bottom:8px;">
        <div style="display:inline-block;background:${scoreInfo.hexColor}22;border:1px solid ${scoreInfo.hexColor}44;border-radius:6px;padding:4px 10px;margin-bottom:4px;">
          <span style="color:${scoreInfo.hexColor};font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:1px;">${scoreInfo.label}</span>
        </div>
        <p style="margin:0;color:rgba(245,242,235,0.5);font-size:12px;">Best competitor: <strong style="color:#F5F2EB;">${topScore}/100</strong></p>
      </div>
    </div>
    <!-- Score bar -->
    <div style="background:rgba(245,242,235,0.06);border-radius:99px;height:8px;overflow:hidden;margin-bottom:8px;">
      <div style="background:${scoreInfo.hexColor};height:8px;border-radius:99px;width:${score}%;"></div>
    </div>
    <p style="margin:0;color:rgba(245,242,235,0.45);font-size:12px;">
      Weighted from response rate (40%), star rating (30%), 5-star conversion (20%), review volume (10%)
    </p>
  </div>

  <!-- ② COMPETITIVE RANK -->
  <div style="background:#111;border:1px solid rgba(245,242,235,0.08);border-radius:12px;overflow:hidden;margin-bottom:20px;">
    <div style="padding:14px 16px;border-bottom:1px solid rgba(245,242,235,0.08);">
      <p style="margin:0;font-size:11px;color:rgba(245,242,235,0.4);text-transform:uppercase;letter-spacing:2px;">Your Competitive Rank</p>
    </div>
    <table style="width:100%;border-collapse:collapse;">
      <tr>
        ${rankPill(ranks.responseRate.rank,  ranks.responseRate.total,  'Response Rate')}
        ${rankPill(ranks.avgRating.rank,     ranks.avgRating.total,     'Star Rating')}
        ${rankPill(ranks.totalReviews.rank,  ranks.totalReviews.total,  'Review Volume')}
        ${rankPill(ranks.fiveStarRate.rank,  ranks.fiveStarRate.total,  '5-Star Rate')}
      </tr>
    </table>
  </div>

  <!-- ③ COMPARISON TABLE -->
  <div style="margin-bottom:20px;">
    <p style="margin:0 0 12px;font-size:11px;color:rgba(245,242,235,0.4);text-transform:uppercase;letter-spacing:2px;">Side-by-Side Breakdown</p>
    <table style="width:100%;border-collapse:collapse;background:#111;border-radius:10px;overflow:hidden;font-size:13px;">
      <thead>
        <tr style="background:#1a1a1a;">
          <th style="padding:11px 16px;text-align:left;color:#FF3232;font-size:10px;text-transform:uppercase;letter-spacing:1.5px;">Business</th>
          <th style="padding:11px 16px;text-align:center;color:#FF3232;font-size:10px;text-transform:uppercase;letter-spacing:1.5px;">Score</th>
          <th style="padding:11px 16px;text-align:center;color:#FF3232;font-size:10px;text-transform:uppercase;letter-spacing:1.5px;">Reviews</th>
          <th style="padding:11px 16px;text-align:center;color:#FF3232;font-size:10px;text-transform:uppercase;letter-spacing:1.5px;">Rating</th>
          <th style="padding:11px 16px;text-align:center;color:#FF3232;font-size:10px;text-transform:uppercase;letter-spacing:1.5px;">Response%</th>
          <th style="padding:11px 16px;text-align:center;color:#FF3232;font-size:10px;text-transform:uppercase;letter-spacing:1.5px;">5★%</th>
        </tr>
      </thead>
      <tbody>
        <tr style="background:#0d0d0d;border-bottom:1px solid #222;">
          <td style="padding:13px 16px;">
            <span style="color:#F5F2EB;font-weight:700;">${escapeHtml(business.name)}</span>
            <span style="display:inline-block;background:#FF3232;color:#fff;font-size:9px;font-weight:700;padding:2px 5px;border-radius:3px;margin-left:6px;text-transform:uppercase;">YOU</span>
          </td>
          <td style="padding:13px 16px;text-align:center;">
            <span style="color:${scoreInfo.hexColor};font-weight:800;font-size:16px;">${score}</span>
            <span style="color:rgba(245,242,235,0.3);font-size:11px;">/100</span>
          </td>
          <td style="padding:13px 16px;color:#F5F2EB;text-align:center;font-weight:700;">${business.total_reviews.toLocaleString()}</td>
          <td style="padding:13px 16px;text-align:center;color:#F5F2EB;font-weight:700;">${business.avg_rating.toFixed(1)}★</td>
          <td style="padding:13px 16px;text-align:center;">
            <span style="color:${business.response_rate >= 70 ? '#3ECF8E' : business.response_rate >= 40 ? '#facc15' : '#FF3232'};font-weight:800;font-size:15px;">${business.response_rate}%</span>
          </td>
          <td style="padding:13px 16px;color:#F5F2EB;text-align:center;font-weight:700;">${business.five_star_rate}%</td>
        </tr>
        ${compRows}
      </tbody>
    </table>
  </div>

  <!-- ④ UNANSWERED NEGATIVE REVIEWS -->
  ${unansweredBlock}

  <!-- ⑤ CATCH-UP CALCULATOR -->
  ${!catchUp.alreadyAt90 ? `
  <div style="background:#111;border:1px solid rgba(245,242,235,0.08);border-radius:12px;padding:20px;margin-bottom:20px;">
    <p style="margin:0 0 12px;font-size:11px;color:rgba(245,242,235,0.4);text-transform:uppercase;letter-spacing:2px;">Catch-Up Calculator</p>
    <p style="margin:0 0 8px;font-size:15px;color:#F5F2EB;font-weight:700;">
      To reach <span style="color:#3ECF8E;">90% response rate</span>: respond to <span style="color:#FF3232;">${catchUp.responsesNeeded} more reviews</span>
    </p>
    <p style="margin:0;color:rgba(245,242,235,0.5);font-size:13px;">
      At 5 responses per day that's <strong style="color:#F5F2EB;">${catchUp.weeksAt5PerWeek} week${catchUp.weeksAt5PerWeek !== 1 ? 's' : ''}</strong> to unlock the 90% threshold - where Google Maps visibility jumps by 23%.
    </p>
  </div>` : ''}

  <!-- ⑥ REVENUE IMPACT -->
  <div style="background:linear-gradient(135deg,#0d1a12 0%,#0d1a12 100%);border:1px solid rgba(62,207,142,0.2);border-radius:12px;padding:20px;margin-bottom:20px;">
    <p style="margin:0 0 12px;font-size:11px;color:#3ECF8E;text-transform:uppercase;letter-spacing:2px;">Revenue Impact of Reaching 90% Response Rate</p>
    <div style="display:flex;gap:20px;flex-wrap:wrap;">
      <div>
        <div style="font-size:28px;font-weight:800;color:#3ECF8E;">+${impact.extraViewsPct}%</div>
        <div style="font-size:12px;color:rgba(245,242,235,0.5);">Google Maps profile views</div>
      </div>
      <div>
        <div style="font-size:28px;font-weight:800;color:#3ECF8E;">+${impact.extraDirectionsPct}%</div>
        <div style="font-size:12px;color:rgba(245,242,235,0.5);">Direction requests</div>
      </div>
      <div>
        <div style="font-size:28px;font-weight:800;color:#3ECF8E;">~${impact.estimatedExtraLeads}</div>
        <div style="font-size:12px;color:rgba(245,242,235,0.5);">Extra enquiries/month*</div>
      </div>
    </div>
    <p style="margin:14px 0 0;color:rgba(245,242,235,0.35);font-size:11px;">*Estimate based on review velocity and industry conversion benchmarks. Actual results vary.</p>
  </div>

  <!-- ⑦ PRIORITY ACTION PLAN -->
  <div style="background:#111;border:1px solid rgba(245,242,235,0.08);border-radius:12px;padding:22px;margin-bottom:28px;">
    <p style="margin:0 0 18px;font-size:11px;color:rgba(245,242,235,0.4);text-transform:uppercase;letter-spacing:2px;">Your Priority Action Plan</p>
    ${actionRows}
  </div>

  <!-- ⑧ REVIEWREPLYAI CTA -->
  <div style="background:#1a0000;border:1px solid rgba(255,50,50,0.3);border-radius:12px;padding:26px;margin-bottom:32px;">
    <p style="margin:0 0 6px;font-size:11px;color:#FF3232;text-transform:uppercase;letter-spacing:2px;">Skip the manual work</p>
    <h3 style="margin:0 0 12px;font-size:18px;color:#F5F2EB;font-weight:700;">Automate every review response in minutes</h3>
    <p style="margin:0 0 18px;color:rgba(245,242,235,0.7);font-size:14px;line-height:1.7;">
      ReviewReplyAI writes personalised, on-brand replies to every Google review - so your response rate never slips again. Most businesses go from 38% to 95%+ in the first week.
    </p>
    <ul style="margin:0 0 20px;padding:0 0 0 0;list-style:none;">
      ${['Responds within minutes of every new review', 'Sounds like you - not a bot', 'Directly improves your Google Maps ranking'].map(item =>
        `<li style="color:rgba(245,242,235,0.7);font-size:13px;padding:4px 0;display:flex;align-items:center;gap:8px;">
          <span style="color:#3ECF8E;font-weight:700;">✓</span> ${item}
        </li>`).join('')}
    </ul>
    <a href="https://reviewreplyai.ca" style="display:inline-block;background:#FF3232;color:#F5F2EB;text-decoration:none;padding:14px 28px;border-radius:7px;font-weight:700;font-size:13px;letter-spacing:1px;text-transform:uppercase;">
      Try ReviewReplyAI Free →
    </a>
  </div>

  <!-- Footer -->
  <p style="color:rgba(245,242,235,0.2);font-size:12px;line-height:1.8;text-align:center;">
    You purchased this report at competitor-review-spy.com<br>
    Questions? <a href="mailto:support@competitor-review-spy.com" style="color:rgba(245,242,235,0.4);">support@competitor-review-spy.com</a>
  </p>

</div>
</body>
</html>`;
}

// ─── Follow-up email (unchanged) ──────────────────────────────────────────────
function followUpEmailHtml(businessName: string): string {
  return `<!DOCTYPE html>
<html>
<head><meta charset="utf-8"><title>5 Tips to Beat Your Competitors on Google Reviews</title></head>
<body style="margin:0;padding:0;background:#080808;font-family:'DM Sans',Arial,sans-serif;color:#F5F2EB;">
  <div style="max-width:640px;margin:0 auto;padding:40px 24px;">
    <h1 style="font-size:24px;letter-spacing:2px;text-transform:uppercase;color:#FF3232;margin:0 0 8px;">
      5 Ways to Close the Review Gap
    </h1>
    <p style="color:rgba(245,242,235,0.6);margin:0 0 32px;">
      Hi ${escapeHtml(businessName)}, here are the highest-leverage moves to outrank your competitors on Google reviews.
    </p>
    ${[
      ['Ask at the right moment', 'Request a review immediately after a positive interaction - delivery, checkout, or service completion. Strike while the sentiment is hot.'],
      ['Text > email for review requests', 'SMS review requests convert at 3–5× the rate of email. Keep it short: "Hi [Name], glad we could help! Mind leaving us a quick Google review? [link]"'],
      ['Respond to every review within 24 h', 'Google\'s algorithm rewards businesses that engage with reviews. Responding also shows prospective customers you care - and turns neutral reviews into repeat business.'],
      ['Make it frictionless', 'Create a short.link or QR code directly to your Google review form. Put it on receipts, packaging, and your email signature.'],
      ['Turn 3-star reviews into 5-star ones', 'Reply privately to unhappy customers, resolve the issue, then gently ask if they\'d update their review. Many will.'],
    ].map(([title, body], i) => `
      <div style="border-left:3px solid #FF3232;padding:0 0 0 20px;margin:0 0 24px;">
        <h3 style="color:#F5F2EB;margin:0 0 8px;font-size:15px;">${i + 1}. ${title}</h3>
        <p style="color:rgba(245,242,235,0.7);margin:0;font-size:14px;line-height:1.7;">${body}</p>
      </div>`).join('')}
    <div style="background:#1a0000;border:1px solid #FF3232;border-radius:8px;padding:24px;margin-top:32px;">
      <p style="color:#F5F2EB;margin:0 0 12px;font-weight:700;">Skip the manual work - automate review responses in minutes.</p>
      <a href="https://reviewreplyai.ca" style="display:inline-block;background:#FF3232;color:#F5F2EB;text-decoration:none;padding:12px 24px;border-radius:4px;font-weight:700;font-size:14px;letter-spacing:1px;text-transform:uppercase;">
        Start with ReviewReplyAI →
      </a>
    </div>
    <p style="color:rgba(245,242,235,0.3);font-size:12px;margin-top:32px;">
      You purchased a Competitor Review Spy report. Unsubscribe: reply "unsubscribe".
    </p>
  </div>
</body>
</html>`;
}

// ─── Exports ──────────────────────────────────────────────────────────────────
export async function sendResultsEmail(
  to: string,
  business: BusinessAnalysis,
  competitors: BusinessAnalysis[]
): Promise<void> {
  try {
    await getResend().emails.send({
      from: FROM,
      to,
      subject: `Your Review Intelligence Report is Ready: ${sanitizePlain(business.name)}`,
      html: resultsEmailHtml(business, competitors),
    });
  } catch (err) {
    console.error('sendResultsEmail error:', err);
  }
}

export async function sendFollowUpEmail(
  to: string,
  businessName: string
): Promise<void> {
  const scheduledAt = new Date(Date.now() + 48 * 60 * 60 * 1000).toISOString();
  try {
    const resend = getResend();
    await resend.emails.send({
      from: FROM,
      to,
      subject: `5 Ways to Close the Review Gap (follow-up from Competitor Review Spy)`,
      html: followUpEmailHtml(businessName),
      scheduledAt,
    } as Parameters<typeof resend.emails.send>[0]);
  } catch (err) {
    console.error('sendFollowUpEmail error:', err);
  }
}
