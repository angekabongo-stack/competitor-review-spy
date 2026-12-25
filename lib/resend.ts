import { Resend } from 'resend';
import type { BusinessAnalysis } from './types';
import { escapeHtml, sanitizePlain } from './security';
import {
  calcHealthScore,
  healthScoreLabel,
  calcCompetitiveRanks,
  getUnansweredNegative,
  countUnansweredNegative,
  buildActionPlan,
  rankLabel,
  rankColor,
  HEALTH_SCORE_WEIGHT_COPY,
} from './report-helpers';
import {
  emailAccentOnWhite,
  personalizeTransactionalHtml,
  replyToSendFields,
  resendFromHeader,
  transactionalFooterHtml,
} from './email-marketing';
import { applyMergeFields, firstNameFallback } from './email-merge';
import { CRS_REFUND_POLICY_SENTENCE } from './refund-policy';

const FROM = process.env.RESEND_FROM_EMAIL ?? 'noreply@competitor-review-spy.com';

function getResend(): Resend {
  const key = process.env.RESEND_API_KEY;
  if (!key) throw new Error('RESEND_API_KEY must be set');
  return new Resend(key);
}

function previewHidden(text: string): string {
  return `<div style="display:none;max-height:0;overflow:hidden;opacity:0;color:transparent">${text}</div>`;
}

function resultsEmailHtml(
  business: BusinessAnalysis,
  competitors: BusinessAnalysis[],
  firstName: string,
  reviewReplyOptIn: boolean,
): string {
  const score      = calcHealthScore(business);
  const scoreInfo  = healthScoreLabel(score);
  const scoreTextColor = emailAccentOnWhite(scoreInfo.hexColor);
  const ranks      = calcCompetitiveRanks(business, competitors);
  const actions    = buildActionPlan(business, competitors);
  const unanswered = getUnansweredNegative(business);
  const unansweredCount = countUnansweredNegative(business);
  const topScore   = competitors.length
    ? Math.max(...competitors.map(c => calcHealthScore(c)))
    : score;
  const competitorName = competitors[0]?.name ?? 'your competitor';

  const compRows = competitors.map(c => {
    const cScore = calcHealthScore(c);
    return `
    <tr style="border-bottom:1px solid #e5e7eb;">
      <td style="padding:13px 16px;color:#111827;font-weight:600;font-size:13px;">${escapeHtml(c.name)}</td>
      <td style="padding:13px 16px;text-align:center;">
        <span style="color:${emailAccentOnWhite(healthScoreLabel(cScore).hexColor)};font-weight:700;font-size:15px;">${cScore}</span>
        <span style="color:#6b7280;font-size:11px;">/100</span>
      </td>
      <td style="padding:13px 16px;color:#374151;text-align:center;font-size:13px;">${c.total_reviews.toLocaleString()}</td>
      <td style="padding:13px 16px;color:#374151;text-align:center;font-size:13px;">${c.avg_rating.toFixed(1)}★</td>
      <td style="padding:13px 16px;color:#374151;text-align:center;font-size:13px;">${c.reviews_per_month}</td>
      <td style="padding:13px 16px;color:#374151;text-align:center;font-size:13px;">${c.five_star_rate}%</td>
    </tr>`;
  }).join('');

  const rankPill = (rank: number, total: number, label: string) => `
    <td style="padding:10px 12px;text-align:center;">
      <div style="font-size:10px;color:#6b7280;text-transform:uppercase;letter-spacing:1px;margin-bottom:4px;">${label}</div>
      <div style="font-size:14px;font-weight:700;color:${emailAccentOnWhite(rankColor(rank, total))};">${rankLabel(rank, total)}</div>
    </td>`;

  const unansweredBlock = unanswered.length > 0 ? `
    <div style="margin-bottom:32px;">
      <div style="display:flex;align-items:center;gap:10px;margin-bottom:14px;">
        <div style="width:10px;height:10px;border-radius:50%;background:#FF3232;"></div>
        <h3 style="margin:0;font-size:12px;color:#FF3232;text-transform:uppercase;letter-spacing:2px;font-weight:700;">
          ${unansweredCount} Unanswered Negative Review${unansweredCount === 1 ? '' : 's'}
        </h3>
      </div>
      ${unanswered.map(r => `
        <div style="background:#fef2f2;border:1px solid #fecaca;border-left:3px solid #FF3232;border-radius:8px;padding:14px 16px;margin-bottom:8px;">
          <div style="display:flex;justify-content:space-between;margin-bottom:6px;">
            <span style="color:#a16207;font-size:13px;">${'★'.repeat(r.rating)}${'☆'.repeat(5 - r.rating)}</span>
            <span style="color:#6b7280;font-size:11px;">${r.relative_time_description} · No response</span>
          </div>
          <p style="margin:0;color:#374151;font-size:13px;line-height:1.6;font-style:italic;">"${r.text ? escapeHtml(r.text.slice(0, 180)) + (r.text.length > 180 ? '…' : '') : 'No text provided.'}"</p>
          <p style="margin:6px 0 0;color:#6b7280;font-size:11px;">${escapeHtml(r.author_name)}</p>
        </div>`).join('')}
      <p style="color:#6b7280;font-size:12px;margin:10px 0 0;line-height:1.6;">
        Everyone who reads this review later will also see whether you answered. A short, calm reply, even two sentences, shows them you care.
      </p>
    </div>` : '';

  const urgencyColor: Record<string, string> = {
    critical: '#FF3232',
    high: '#a16207',
    medium: '#047857',
  };

  const actionRows = actions.map((a, i) => `
    <div style="display:flex;gap:14px;margin-bottom:16px;">
      <div style="flex-shrink:0;width:28px;height:28px;border-radius:50%;background:${urgencyColor[a.urgency]};display:flex;align-items:center;justify-content:center;font-weight:700;font-size:13px;color:#ffffff;line-height:28px;text-align:center;">${i + 1}</div>
      <div style="flex:1;">
        <div style="display:flex;align-items:center;gap:8px;margin-bottom:4px;">
          <span style="color:#111827;font-weight:700;font-size:14px;">${escapeHtml(a.title)}</span>
          <span style="background:#f3f4f6;color:#6b7280;font-size:10px;padding:2px 7px;border-radius:4px;text-transform:uppercase;letter-spacing:0.5px;">${a.timeframe}</span>
        </div>
        <p style="margin:0;color:#374151;font-size:13px;line-height:1.65;">${escapeHtml(a.body)}</p>
      </div>
    </div>`).join('');

  const reviewReplyBlock = reviewReplyOptIn ? `
  <div style="background:#fef2f2;border:1px solid #fecaca;border-radius:12px;padding:26px;margin-bottom:32px;">
    <p style="margin:0 0 6px;font-size:11px;color:#FF3232;text-transform:uppercase;letter-spacing:2px;">Want help with step 1?</p>
    <h3 style="margin:0 0 12px;font-size:18px;color:#111827;font-weight:700;">Draft a reply with ReviewReply AI</h3>
    <p style="margin:0 0 18px;color:#374151;font-size:14px;line-height:1.7;">
      ReviewReply AI is the other tool I built. Paste in a review and it writes a ready-to-post reply. You can try it free on the site, no card or signup needed.
    </p>
    <a href="https://reviewreplyai.ca" style="display:inline-block;background:#FF3232;color:#ffffff;text-decoration:none;padding:14px 28px;border-radius:7px;font-weight:700;font-size:13px;letter-spacing:1px;text-transform:uppercase;">
      Write my reply free
    </a>
  </div>` : '';

  const preview = `Your score is ${score}/100. Start with the action plan near the bottom.`;

  return personalizeTransactionalHtml(`<!DOCTYPE html>
<html>
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Your report is ready: ${escapeHtml(business.name)} vs ${escapeHtml(competitorName)}</title></head>
<body style="margin:0;padding:0;background:#f8fafc;font-family:'DM Sans',Arial,sans-serif;color:#111827;">
<div style="max-width:640px;margin:0 auto;padding:40px 20px;background:#ffffff;">
  ${previewHidden(preview)}

  <div style="margin-bottom:32px;">
    <p style="margin:0 0 4px;font-size:11px;color:#6b7280;text-transform:uppercase;letter-spacing:2px;">Competitor Review Spy</p>
    <h1 style="margin:0 0 6px;font-size:26px;font-weight:800;color:#111827;letter-spacing:-0.3px;">Your report is ready</h1>
    <p style="margin:0 0 16px;color:#374151;font-size:15px;line-height:1.7;">Hi ${escapeHtml(firstName)},</p>
    <p style="margin:0 0 12px;color:#374151;font-size:15px;line-height:1.7;">Thanks for your order. Here's your report for ${escapeHtml(business.name)}. It's built from live Google data pulled just now.</p>
    <p style="margin:0;color:#6b7280;font-size:13px;">${escapeHtml(business.name)} · ${escapeHtml(business.formatted_address)}</p>
    <p style="margin:12px 0 0;color:#374151;font-size:14px;line-height:1.7;">If you only have two minutes, skip to <strong>Your Priority Action Plan</strong> near the bottom. It's in order of what to do first.</p>
  </div>

  <div style="background:#ffffff;border:1px solid #e5e7eb;border-radius:12px;padding:24px;margin-bottom:20px;">
    <p style="margin:0 0 16px;font-size:11px;color:#6b7280;text-transform:uppercase;letter-spacing:2px;">Review Health Score</p>
    <div style="display:flex;align-items:flex-end;gap:16px;margin-bottom:16px;">
      <div>
        <span style="font-size:60px;font-weight:800;color:${scoreTextColor};line-height:1;">${score}</span>
        <span style="font-size:22px;color:#6b7280;">/100</span>
      </div>
      <div style="padding-bottom:8px;">
        <div style="display:inline-block;background:${scoreInfo.hexColor}22;border:1px solid ${scoreInfo.hexColor}44;border-radius:6px;padding:4px 10px;margin-bottom:4px;">
          <span style="color:${scoreTextColor};font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:1px;">${scoreInfo.label}</span>
        </div>
        <p style="margin:0;color:#6b7280;font-size:12px;">Best competitor: <strong style="color:#111827;">${topScore}/100</strong></p>
      </div>
    </div>
    <div style="background:#e5e7eb;border-radius:99px;height:8px;overflow:hidden;margin-bottom:8px;">
      <div style="background:${scoreInfo.hexColor};height:8px;border-radius:99px;width:${score}%;"></div>
    </div>
    <p style="margin:0;color:#6b7280;font-size:12px;">
      ${HEALTH_SCORE_WEIGHT_COPY}
    </p>
  </div>

  <div style="background:#ffffff;border:1px solid #e5e7eb;border-radius:12px;overflow:hidden;margin-bottom:20px;">
    <div style="padding:14px 16px;border-bottom:1px solid #e5e7eb;">
      <p style="margin:0;font-size:11px;color:#6b7280;text-transform:uppercase;letter-spacing:2px;">Your Competitive Rank</p>
    </div>
    <table style="width:100%;border-collapse:collapse;">
      <tr>
        ${rankPill(ranks.avgRating.rank,     ranks.avgRating.total,     'Star Rating')}
        ${rankPill(ranks.totalReviews.rank,  ranks.totalReviews.total,  'Review Volume')}
        ${rankPill(ranks.fiveStarRate.rank,  ranks.fiveStarRate.total,  '5-Star Rate')}
      </tr>
    </table>
  </div>

  <div style="margin-bottom:20px;">
    <p style="margin:0 0 12px;font-size:11px;color:#6b7280;text-transform:uppercase;letter-spacing:2px;">Side-by-Side Breakdown</p>
    <table style="width:100%;border-collapse:collapse;background:#ffffff;border:1px solid #e5e7eb;border-radius:10px;overflow:hidden;font-size:13px;">
      <thead>
        <tr style="background:#f8fafc;">
          <th style="padding:11px 16px;text-align:left;color:#FF3232;font-size:10px;text-transform:uppercase;letter-spacing:1.5px;">Business</th>
          <th style="padding:11px 16px;text-align:center;color:#FF3232;font-size:10px;text-transform:uppercase;letter-spacing:1.5px;">Score</th>
          <th style="padding:11px 16px;text-align:center;color:#FF3232;font-size:10px;text-transform:uppercase;letter-spacing:1.5px;">Reviews</th>
          <th style="padding:11px 16px;text-align:center;color:#FF3232;font-size:10px;text-transform:uppercase;letter-spacing:1.5px;">Rating</th>
          <th style="padding:11px 16px;text-align:center;color:#FF3232;font-size:10px;text-transform:uppercase;letter-spacing:1.5px;">/mo</th>
          <th style="padding:11px 16px;text-align:center;color:#FF3232;font-size:10px;text-transform:uppercase;letter-spacing:1.5px;">5★%</th>
        </tr>
      </thead>
      <tbody>
        <tr style="background:#ffffff;border-bottom:1px solid #e5e7eb;">
          <td style="padding:13px 16px;">
            <span style="color:#111827;font-weight:700;">${escapeHtml(business.name)}</span>
            <span style="display:inline-block;background:#FF3232;color:#ffffff;font-size:9px;font-weight:700;padding:2px 5px;border-radius:3px;margin-left:6px;text-transform:uppercase;">YOU</span>
          </td>
          <td style="padding:13px 16px;text-align:center;">
            <span style="color:${scoreTextColor};font-weight:800;font-size:16px;">${score}</span>
            <span style="color:#6b7280;font-size:11px;">/100</span>
          </td>
          <td style="padding:13px 16px;color:#111827;text-align:center;font-weight:700;">${business.total_reviews.toLocaleString()}</td>
          <td style="padding:13px 16px;text-align:center;color:#111827;font-weight:700;">${business.avg_rating.toFixed(1)}★</td>
          <td style="padding:13px 16px;color:#111827;text-align:center;font-weight:700;">${business.reviews_per_month}</td>
          <td style="padding:13px 16px;color:#111827;text-align:center;font-weight:700;">${business.five_star_rate}%</td>
        </tr>
        ${compRows}
      </tbody>
    </table>
  </div>

  ${unansweredBlock}

  <div style="background:#ffffff;border:1px solid #e5e7eb;border-radius:12px;padding:22px;margin-bottom:28px;">
    <p style="margin:0 0 18px;font-size:11px;color:#6b7280;text-transform:uppercase;letter-spacing:2px;">Your Priority Action Plan</p>
    ${actionRows}
  </div>

  ${reviewReplyBlock}

  <p style="color:#6b7280;font-size:13px;line-height:1.8;">
    Your report is also saved in your dashboard at competitor-review-spy.com/login. Questions? Just reply to this email and it comes to me. You can also reach us at support@competitor-review-spy.com.
  </p>
  <p style="color:#6b7280;font-size:13px;line-height:1.8;">
    ${escapeHtml(CRS_REFUND_POLICY_SENTENCE)}
  </p>
  <p style="color:#374151;font-size:14px;line-height:1.7;margin-top:20px;">
    Angel<br>Founder, Competitor Review Spy
  </p>

  ${transactionalFooterHtml()}
</div>
</body>
</html>`);
}

export async function sendResultsEmail(
  to: string,
  business: BusinessAnalysis,
  competitors: BusinessAnalysis[],
  options?: { firstName?: string | null; reviewReplyOptIn?: boolean },
): Promise<void> {
  const firstName = firstNameFallback(options?.firstName, to);
  const competitorName = competitors[0]?.name ?? 'your competitor';
  const html = applyMergeFields(
    resultsEmailHtml(business, competitors, firstName, Boolean(options?.reviewReplyOptIn)),
    { first_name: firstName, business_name: business.name, competitor_name: competitorName },
  );
  const { error } = await getResend().emails.send({
    from: resendFromHeader(FROM),
    to,
    subject: `Your report is ready: ${sanitizePlain(business.name)} vs ${sanitizePlain(competitorName)}`,
    html,
    ...replyToSendFields(),
  });
  if (error) {
    const message = error.message || 'Resend rejected the results email';
    console.error('sendResultsEmail error:', message);
    throw new Error(message);
  }
}
