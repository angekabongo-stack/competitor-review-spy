import type { BusinessAnalysis } from '@/lib/types';
import { buildActionPlan, calcCatchUp, calcRevenueImpact, getUnansweredNegative } from '@/lib/report-helpers';

const urgencyStyles = {
  critical: { dot: 'bg-red-accent',    num: 'bg-red-accent text-white',    badge: 'bg-red-accent/10 text-red-accent border-red-accent/30' },
  high:     { dot: 'bg-yellow-400',    num: 'bg-yellow-400 text-black',    badge: 'bg-yellow-400/10 text-yellow-400 border-yellow-400/30' },
  medium:   { dot: 'bg-green-positive',num: 'bg-green-positive text-black', badge: 'bg-green-positive/10 text-green-positive border-green-positive/30' },
};

export default function ActionPlan({
  business,
  competitors,
}: {
  business: BusinessAnalysis;
  competitors: BusinessAnalysis[];
}) {
  const actions    = buildActionPlan(business, competitors);
  const catchUp    = calcCatchUp(business);
  const impact     = calcRevenueImpact(business);
  const unanswered = getUnansweredNegative(business);

  return (
    <div className="space-y-6">

      {/* Unanswered negative reviews */}
      {unanswered.length > 0 && (
        <div>
          <div className="flex items-center gap-2 mb-3">
            <span className="w-2 h-2 rounded-full bg-red-accent" />
            <h3 className="text-red-accent text-xs font-bold uppercase tracking-widest">
              {unanswered.length} Unanswered Negative Review{unanswered.length > 1 ? 's' : ''} — Costing You Customers Now
            </h3>
          </div>
          <div className="space-y-3">
            {unanswered.map((r, i) => (
              <div key={i} className="bg-red-accent/5 border border-red-accent/20 border-l-2 border-l-red-accent rounded-xl p-4">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-yellow-400 text-sm">{'★'.repeat(r.rating)}{'☆'.repeat(5 - r.rating)}</span>
                  <span className="text-cream-muted text-xs">{r.relative_time_description} · No response</span>
                </div>
                <p className="text-cream-muted text-sm leading-relaxed italic line-clamp-3">
                  &ldquo;{r.text || 'No text provided.'}&rdquo;
                </p>
                <p className="text-cream-muted text-xs mt-2">— {r.author_name}</p>
              </div>
            ))}
          </div>
          <p className="text-cream-muted text-xs mt-3 leading-relaxed">
            Every future customer reading these reviews also sees your silence. A professional reply — even two sentences — turns a liability into proof that you care.
          </p>
        </div>
      )}

      {/* Catch-up calculator */}
      {!catchUp.alreadyAt90 && (
        <div className="bg-cream-faint border border-cream-border rounded-xl p-5">
          <p className="text-cream-muted text-xs uppercase tracking-widest mb-3">Catch-Up Calculator</p>
          <p className="text-cream text-base font-semibold mb-1">
            To reach{' '}
            <span className="text-green-positive">90% response rate</span>:
            respond to{' '}
            <span className="text-red-accent font-bold">{catchUp.responsesNeeded} more reviews</span>
          </p>
          <p className="text-cream-muted text-sm">
            At 5 responses per day — <strong className="text-cream">{catchUp.weeksAt5PerWeek} week{catchUp.weeksAt5PerWeek !== 1 ? 's' : ''}</strong> to unlock the 90% threshold where Google Maps visibility jumps +23%.
          </p>
        </div>
      )}

      {/* Revenue impact */}
      <div className="bg-green-positive/5 border border-green-positive/20 rounded-xl p-5">
        <p className="text-green-positive text-xs uppercase tracking-widest mb-4">Revenue Impact of Reaching 90% Response Rate</p>
        <div className="grid grid-cols-3 gap-4 text-center">
          <div>
            <p className="font-heading text-4xl text-green-positive">+{impact.extraViewsPct}%</p>
            <p className="text-cream-muted text-xs mt-1">Google Maps profile views</p>
          </div>
          <div>
            <p className="font-heading text-4xl text-green-positive">+{impact.extraDirectionsPct}%</p>
            <p className="text-cream-muted text-xs mt-1">Direction requests</p>
          </div>
          <div>
            <p className="font-heading text-4xl text-green-positive">~{impact.estimatedExtraLeads}</p>
            <p className="text-cream-muted text-xs mt-1">Extra enquiries/month*</p>
          </div>
        </div>
        <p className="text-cream-muted text-xs mt-4">*Estimate based on review velocity and industry benchmarks.</p>
      </div>

      {/* Priority action plan */}
      <div>
        <p className="text-cream-muted text-xs uppercase tracking-widest mb-4">Your Priority Action Plan</p>
        <div className="space-y-4">
          {actions.map((action, i) => {
            const s = urgencyStyles[action.urgency];
            return (
              <div key={i} className="flex gap-4">
                <div className={`shrink-0 w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold ${s.num}`}>
                  {i + 1}
                </div>
                <div className="flex-1 pt-0.5">
                  <div className="flex flex-wrap items-center gap-2 mb-1.5">
                    <span className="text-cream font-semibold text-sm">{action.title}</span>
                    <span className={`text-xs px-2 py-0.5 rounded border font-medium ${s.badge}`}>
                      {action.timeframe}
                    </span>
                  </div>
                  <p className="text-cream-muted text-sm leading-relaxed">{action.body}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
