import type { BusinessAnalysis } from '@/lib/types';
import { calcHealthScore, healthScoreLabel, calcCompetitiveRanks, rankLabel } from '@/lib/report-helpers';

const rankColorClass: Record<number, string> = {};

function RankBadge({ rank, total, label }: { rank: number; total: number; label: string }) {
  const isFirst = rank === 1;
  const isLast  = rank === total;
  return (
    <div className="text-center">
      <p className="text-cream-muted text-[10px] uppercase tracking-widest mb-1">{label}</p>
      <p className={`font-bold text-sm ${isFirst ? 'text-green-positive' : isLast ? 'text-red-accent' : 'text-yellow-400'}`}>
        {rankLabel(rank, total)}
      </p>
    </div>
  );
}

export default function HealthScoreCard({
  business,
  competitors,
}: {
  business: BusinessAnalysis;
  competitors: BusinessAnalysis[];
}) {
  const score     = calcHealthScore(business);
  const info      = healthScoreLabel(score);
  const ranks     = calcCompetitiveRanks(business, competitors);
  const topScore  = Math.max(...competitors.map(c => calcHealthScore(c)));

  const colorMap: Record<string, string> = {
    'green-positive': 'text-green-positive',
    'yellow-400':     'text-yellow-400',
    'orange-400':     'text-orange-400',
    'red-accent':     'text-red-accent',
  };
  const bgMap: Record<string, string> = {
    'green-positive': 'bg-green-positive/10 border-green-positive/30',
    'yellow-400':     'bg-yellow-400/10 border-yellow-400/30',
    'orange-400':     'bg-orange-400/10 border-orange-400/30',
    'red-accent':     'bg-red-accent/10 border-red-accent/30',
  };
  const barMap: Record<string, string> = {
    'green-positive': 'bg-green-positive',
    'yellow-400':     'bg-yellow-400',
    'orange-400':     'bg-orange-400',
    'red-accent':     'bg-red-accent',
  };

  return (
    <div className="space-y-4">
      {/* Score card */}
      <div className="bg-cream-faint border border-cream-border rounded-2xl p-6">
        <p className="text-cream-muted text-xs uppercase tracking-widest mb-4">Review Health Score</p>

        <div className="flex items-end gap-4 mb-4">
          <div className={`font-heading text-7xl leading-none ${colorMap[info.color]}`}>
            {score}
          </div>
          <div className="pb-2">
            <span className={`text-cream-muted text-xl`}>/100</span>
            <div className={`mt-1 inline-flex items-center gap-1.5 border rounded-md px-2.5 py-1 text-xs font-bold uppercase tracking-wider ${bgMap[info.color]} ${colorMap[info.color]}`}>
              {info.label}
            </div>
          </div>
        </div>

        {/* Progress bar */}
        <div className="w-full bg-cream-faint rounded-full h-2.5 mb-2 overflow-hidden">
          <div
            className={`h-2.5 rounded-full transition-all ${barMap[info.color]}`}
            style={{ width: `${score}%` }}
          />
        </div>
        <div className="flex justify-between text-xs text-cream-muted mb-4">
          <span>0</span>
          <span>Best competitor: <strong className="text-cream">{topScore}/100</strong></span>
          <span>100</span>
        </div>
        <p className="text-cream-muted text-xs">
          Weighted: response rate (40%) · star rating (30%) · 5-star conversion (20%) · review volume (10%)
        </p>
      </div>

      {/* Competitive ranks */}
      <div className="bg-cream-faint border border-cream-border rounded-2xl p-5">
        <p className="text-cream-muted text-xs uppercase tracking-widest mb-4">Your Competitive Rank</p>
        <div className="grid grid-cols-4 divide-x divide-cream-border">
          <RankBadge rank={ranks.responseRate.rank}  total={ranks.responseRate.total}  label="Response Rate" />
          <RankBadge rank={ranks.avgRating.rank}     total={ranks.avgRating.total}     label="Star Rating" />
          <RankBadge rank={ranks.totalReviews.rank}  total={ranks.totalReviews.total}  label="Review Volume" />
          <RankBadge rank={ranks.fiveStarRate.rank}  total={ranks.fiveStarRate.total}  label="5-Star Rate" />
        </div>
      </div>
    </div>
  );
}
