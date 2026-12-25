'use client';

import { Suspense, useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';

type Step = 'input' | 'loading' | 'teaser' | 'done';

interface Snapshot {
  name: string;
  formatted_address: string;
  total_reviews: number;
  avg_rating: number;
  reviews_per_month: number;
  five_star_rate: number;
  health_score: number;
  score_label: string;
  score_color: string;
}

function isValidUrl(val: string) {
  try { new URL(val); return true; } catch { return false; }
}

function isValidEmail(val: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val);
}

function ScoreBar({ score, color }: { score: number; color: string }) {
  return (
    <div>
      <div className="flex items-center justify-between mb-2">
        <span className="text-cream text-sm font-semibold">Reputation Score</span>
        <span className="font-heading text-2xl" style={{ color }}>{score}/100</span>
      </div>
      <div className="h-2.5 bg-bg rounded-full overflow-hidden border border-cream-border">
        <div
          className="h-full rounded-full transition-all duration-700"
          style={{ width: `${score}%`, backgroundColor: color }}
        />
      </div>
    </div>
  );
}

export default function FreeReportPage() {
  return (
    <Suspense>
      <FreeReportForm />
    </Suspense>
  );
}

function FreeReportForm() {
  const searchParams = useSearchParams();
  const [step, setStep]         = useState<Step>('input');
  const [url, setUrl]           = useState('');
  const [urlError, setUrlError] = useState('');
  const [snapshot, setSnapshot] = useState<Snapshot | null>(null);
  const [email, setEmail]       = useState('');
  const [emailError, setEmailError]   = useState('');
  const [emailLoading, setEmailLoading] = useState(false);

  useEffect(() => {
    const emailParam = searchParams.get('email');
    if (emailParam) setEmail(emailParam);
  }, [searchParams]);

  async function handleUrlSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!isValidUrl(url)) {
      setUrlError('Please enter a valid Google Business URL.');
      return;
    }
    setUrlError('');
    setStep('loading');

    try {
      const res = await fetch('/api/free-snapshot', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ business_url: url }),
      });

      if (!res.ok) {
        const data = await res.json();
        setUrlError(data.error ?? "We couldn't find that business. Try copying the URL directly from Google Maps.");
        setStep('input');
        return;
      }

      setSnapshot(await res.json());
      setStep('teaser');
    } catch {
      setUrlError('Network error - please check your connection and try again.');
      setStep('input');
    }
  }

  async function handleEmailSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!isValidEmail(email)) {
      setEmailError('Please enter a valid email address.');
      return;
    }
    setEmailError('');
    setEmailLoading(true);

    try {
      const res = await fetch('/api/leads/free-report', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: email.trim().toLowerCase(),
          business_name:      snapshot!.name,
          formatted_address:  snapshot!.formatted_address,
          total_reviews:      snapshot!.total_reviews,
          avg_rating:         snapshot!.avg_rating,
          reviews_per_month:  snapshot!.reviews_per_month,
          health_score:       snapshot!.health_score,
          score_label:        snapshot!.score_label,
          score_color:        snapshot!.score_color,
        }),
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setEmailError(
          typeof data.error === 'string' && data.error
            ? data.error
            : 'We could not send your breakdown. Please try again.',
        );
        return;
      }

      if (typeof window !== 'undefined' && (window as any).fbq) {
        (window as any).fbq('track', 'Lead');
      }

      setStep('done');
    } catch {
      setEmailError('Something went wrong. Please try again.');
    } finally {
      setEmailLoading(false);
    }
  }

  const scoreColor = snapshot?.score_color ?? '#FF3232';

  return (
    <main className="min-h-screen bg-bg px-6 py-16">
      <div className="max-w-2xl mx-auto">

        {/* ── STEP: URL input ───────────────────────────────────────────── */}
        {step === 'input' && (
          <div>
            <p className="text-red-accent text-xs font-semibold uppercase tracking-widest mb-3">
              Free snapshot
            </p>
            <h1 className="font-heading text-5xl md:text-6xl text-cream tracking-wide mb-4 leading-none">
              See where you actually stand.
            </h1>
            <p className="text-cream-muted text-base leading-relaxed mb-8">
              Paste your Google Business URL below. We&apos;ll pull your live review data in seconds - free. No card, no signup.
            </p>

            <form onSubmit={handleUrlSubmit} className="space-y-4">
              <div>
                <label className="block text-cream-muted text-xs uppercase tracking-widest mb-2">
                  Your Google Business URL
                </label>
                <input
                  type="url"
                  value={url}
                  onChange={(e) => { setUrl(e.target.value); setUrlError(''); }}
                  placeholder="https://www.google.com/maps/place/your-business/..."
                  required
                  className="w-full bg-cream-faint border border-cream-border rounded-lg px-4 py-3.5 text-cream placeholder:text-cream-muted/40 focus:outline-none focus:border-red-accent transition-colors text-sm"
                />
                <p className="text-cream-muted text-xs mt-1.5">
                  Search your business on Google Maps and copy the URL from your browser bar.
                </p>
              </div>

              {urlError && (
                <div className="bg-red-accent/10 border border-red-accent/30 rounded-lg px-4 py-3">
                  <p className="text-red-accent text-sm">{urlError}</p>
                </div>
              )}

              <button
                type="submit"
                className="w-full bg-red-accent hover:bg-red-hover text-white font-heading text-2xl tracking-widest py-5 rounded-lg transition-all duration-150 hover:shadow-[0_0_30px_rgba(255,50,50,0.35)] active:scale-[0.99]"
              >
                Get my free snapshot →
              </button>
              <p className="text-cream-muted text-xs text-center">
                Takes 10 seconds · No card required
              </p>
            </form>

            <div className="mt-10 pt-8 border-t border-cream-border flex gap-10">
              {[['Live', 'Google review data'], ['Free', 'no card, instant'], ['Yours', 'your own listing']].map(([val, label]) => (
                <div key={label}>
                  <p className="font-heading text-2xl text-red-accent">{val}</p>
                  <p className="text-cream-muted text-xs mt-0.5">{label}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ── STEP: Loading ─────────────────────────────────────────────── */}
        {step === 'loading' && (
          <div className="text-center pt-24">
            <div className="w-12 h-12 border-2 border-red-accent/40 border-t-red-accent rounded-full animate-spin mx-auto mb-6" />
            <h2 className="font-heading text-3xl text-cream tracking-wide mb-2">Pulling your data…</h2>
            <p className="text-cream-muted text-sm">Fetching live Google review data. Usually under 5 seconds.</p>
          </div>
        )}

        {/* ── STEP: Teaser ──────────────────────────────────────────────── */}
        {step === 'teaser' && snapshot && (
          <div className="space-y-5">
            {/* Business header */}
            <div>
              <div className="inline-flex items-center gap-2 bg-green-positive/10 border border-green-positive/30 rounded-full px-4 py-1.5 mb-4">
                <span className="w-1.5 h-1.5 rounded-full bg-green-positive" />
                <span className="text-green-positive text-xs font-semibold uppercase tracking-widest">
                  Live data pulled
                </span>
              </div>
              <h1 className="font-heading text-4xl text-cream tracking-wide leading-tight">{snapshot.name}</h1>
              <p className="text-cream-muted text-sm mt-1">{snapshot.formatted_address}</p>
            </div>

            {/* Your stats - unlocked */}
            <div className="bg-cream-faint border border-cream-border rounded-xl p-5">
              <p className="text-cream-muted text-xs uppercase tracking-widest font-semibold mb-4">
                Your business - live data ✓
              </p>
              <div className="grid grid-cols-3 gap-3 mb-5">
                {[
                  { value: snapshot.total_reviews, label: 'reviews' },
                  { value: `${snapshot.avg_rating.toFixed(1)}★`, label: 'avg rating' },
                  { value: snapshot.reviews_per_month, label: 'reviews/mo' },
                ].map(({ value, label }) => (
                  <div key={label} className="bg-bg border border-cream-border rounded-lg p-3 text-center">
                    <p className="font-heading text-2xl text-cream">{value}</p>
                    <p className="text-cream-muted text-xs mt-0.5">{label}</p>
                  </div>
                ))}
              </div>
              <ScoreBar score={snapshot.health_score} color={scoreColor} />
              <p className="text-right text-xs mt-1" style={{ color: scoreColor }}>
                {snapshot.score_label}
              </p>
            </div>

            {/* Competitor section - blurred */}
            <div className="relative bg-cream-faint border border-cream-border rounded-xl p-5 overflow-hidden">
              {/* Blurred placeholder underneath */}
              <div className="blur-sm select-none pointer-events-none" aria-hidden>
                <p className="text-cream-muted text-xs uppercase tracking-widest font-semibold mb-4">
                  Competitor #1 - live data
                </p>
                <div className="grid grid-cols-3 gap-3 mb-5">
                  {['███', '████', '██'].map((v, i) => (
                    <div key={i} className="bg-bg border border-cream-border rounded-lg p-3 text-center">
                      <p className="font-heading text-2xl text-green-positive">{v}</p>
                      <p className="text-cream-muted text-xs mt-0.5">
                        {['reviews', 'avg rating', 'reviews/mo'][i]}
                      </p>
                    </div>
                  ))}
                </div>
                <div className="h-2.5 bg-bg rounded-full overflow-hidden border border-cream-border">
                  <div className="h-full rounded-full w-4/5 bg-green-positive/50" />
                </div>
              </div>

              {/* Lock overlay */}
              <div className="absolute inset-0 flex flex-col items-center justify-center bg-bg/80 backdrop-blur-[2px] p-6">
                <div className="w-9 h-9 rounded-full bg-red-accent/15 border border-red-accent/30 flex items-center justify-center mb-3">
                  <span className="text-sm">🔒</span>
                </div>
                <p className="text-cream font-semibold text-sm text-center mb-1">
                  Your competitor&apos;s data is ready
                </p>
                <p className="text-cream-muted text-xs text-center">
                  Enter your email below to unlock the comparison
                </p>
              </div>
            </div>

            {/* Email gate */}
            <div className="bg-red-accent/5 border border-red-accent/20 rounded-xl p-5">
              <h2 className="font-heading text-2xl text-cream tracking-wide mb-1">
                Unlock the full breakdown - free
              </h2>
              <p className="text-cream-muted text-sm mb-4">
                We&apos;ll email your Review Health Score and what the free check can and cannot show. The full report compares you with up to 3 competitors.
              </p>

              <form onSubmit={handleEmailSubmit} className="space-y-3">
                <input
                  type="email"
                  value={email}
                  onChange={(e) => { setEmail(e.target.value); setEmailError(''); }}
                  placeholder="you@yourbusiness.com"
                  required
                  className="w-full bg-bg border border-cream-border rounded-lg px-4 py-3 text-cream placeholder:text-cream-muted/40 focus:outline-none focus:border-red-accent transition-colors text-sm"
                />
                {emailError && <p className="text-red-accent text-sm">{emailError}</p>}
                <button
                  type="submit"
                  disabled={emailLoading}
                  className="w-full bg-red-accent hover:bg-red-hover disabled:opacity-60 text-white font-heading text-xl tracking-widest py-4 rounded-lg transition-all duration-150 hover:shadow-[0_0_30px_rgba(255,50,50,0.35)]"
                >
                  {emailLoading ? 'Sending…' : 'Send me the breakdown →'}
                </button>
                <p className="text-cream-muted text-xs text-center">No spam. Unsubscribe any time.</p>
              </form>
            </div>
          </div>
        )}

        {/* ── STEP: Done - upsell ───────────────────────────────────────── */}
        {step === 'done' && snapshot && (
          <div className="space-y-6">
            <div>
              <div className="inline-flex items-center gap-2 bg-green-positive/10 border border-green-positive/30 rounded-full px-4 py-1.5 mb-5">
                <span className="w-1.5 h-1.5 rounded-full bg-green-positive" />
                <span className="text-green-positive text-xs font-semibold uppercase tracking-widest">
                  Breakdown sent - check your inbox
                </span>
              </div>
              <h1 className="font-heading text-5xl text-cream tracking-wide mb-3">You&apos;re in.</h1>
              <p className="text-cream-muted text-base leading-relaxed">
                Your breakdown is on its way. While it lands - here&apos;s what it means.
              </p>
            </div>

            {/* Score recap */}
            <div className="bg-cream-faint border border-cream-border rounded-xl p-5">
              <p className="text-cream-muted text-xs uppercase tracking-widest font-semibold mb-3">Your score</p>
              <div className="flex items-end gap-3 mb-3">
                <span className="font-heading text-5xl" style={{ color: scoreColor }}>
                  {snapshot.health_score}
                </span>
                <span className="font-heading text-2xl text-cream-muted mb-1">/100</span>
                <span className="text-sm mb-2" style={{ color: scoreColor }}>{snapshot.score_label}</span>
              </div>
              <div className="h-2 bg-bg rounded-full overflow-hidden border border-cream-border">
                <div
                  className="h-full rounded-full"
                  style={{ width: `${snapshot.health_score}%`, backgroundColor: scoreColor }}
                />
              </div>
            </div>

            {/* What's still locked */}
            <div className="border border-cream-border rounded-xl p-5 space-y-3">
              <p className="text-cream font-semibold text-sm mb-1">What you still don&apos;t know:</p>
              {[
                "Their star rating and 5-star share vs yours",
                "How many reviews they're getting per month vs you",
                "Their reputation score - and the exact gap between you",
                "A short action plan in order of what to do first",
              ].map((item) => (
                <div key={item} className="flex items-start gap-3">
                  <span className="text-red-accent mt-0.5 flex-shrink-0">→</span>
                  <p className="text-cream-muted text-sm">{item}</p>
                </div>
              ))}
            </div>

            {/* Hard upsell */}
            <div className="bg-red-accent/5 border border-red-accent/30 rounded-xl p-6">
              <p className="text-red-accent text-xs font-semibold uppercase tracking-widest mb-2">Full report</p>
              <h2 className="font-heading text-3xl text-cream tracking-wide mb-3">
                See their actual numbers.<br />$9. Results in minutes.
              </h2>
              <p className="text-cream-muted text-sm leading-relaxed mb-5">
                Live Google data. Your business vs your specific competitor, side by side. Star rating, review velocity, 5-star share, and a priority action plan. One-time charge. No subscription.
              </p>
              <Link
                href={`/analyze?email=${encodeURIComponent(email)}&business_url=${encodeURIComponent(url)}`}
                className="block text-center bg-red-accent hover:bg-red-hover text-white font-heading text-2xl tracking-widest py-5 rounded-lg transition-all duration-150 hover:shadow-[0_0_30px_rgba(255,50,50,0.35)] active:scale-[0.99]"
                onClick={() => {
                  if (typeof window !== 'undefined' && (window as any).fbq) {
                    (window as any).fbq('track', 'InitiateCheckout', { value: 9.00, currency: 'USD' });
                  }
                }}
              >
                Get my competitor report - $9 →
              </Link>
              <p className="text-cream-muted text-xs text-center mt-3">
                Secure payment via Stripe · One-time charge · No subscription
              </p>
            </div>
          </div>
        )}

      </div>
    </main>
  );
}
