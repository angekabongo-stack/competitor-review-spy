'use client';

import { useState } from 'react';
import Link from 'next/link';

const PREVIEW_STATS = [
  { label: 'Your business', reviews: 14, rating: '4.2', perMonth: '2', score: 34, color: 'text-red-accent' },
  { label: 'Competitor #1', reviews: 203, rating: '4.8', perMonth: '11', score: 89, color: 'text-green-positive' },
];

export default function FreePreviewPage() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState('');

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const res = await fetch('/api/leads/facebook', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: '', email: email.trim().toLowerCase() }),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error ?? 'Something went wrong');
      }

      setDone(true);
      if (typeof window !== 'undefined' && (window as any).fbq) {
        (window as any).fbq('track', 'Lead');
      }
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Something went wrong - try again.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-bg px-6 py-16">
      <div className="max-w-2xl mx-auto">

        {done ? (
          <div className="text-center pt-8">
            <div className="inline-flex items-center gap-2 bg-green-positive/10 border border-green-positive/30 rounded-full px-4 py-1.5 mb-6">
              <span className="w-1.5 h-1.5 rounded-full bg-green-positive" />
              <span className="text-green-positive text-xs font-semibold uppercase tracking-widest">
                You&apos;re in
              </span>
            </div>
            <h1 className="font-heading text-5xl text-cream tracking-wide mb-4">Check your inbox.</h1>
            <p className="text-cream-muted text-base leading-relaxed mb-8">
              Your breakdown is on its way. We&apos;ll show you exactly what separates the top-ranked businesses from everyone else - and what to do about it.
            </p>
            <p className="text-cream-muted text-sm mb-4">Want the full live data on YOUR competitor right now?</p>
            <Link
              href="/analyze"
              className="inline-block bg-red-accent hover:bg-red-hover text-white font-heading text-xl tracking-widest px-8 py-4 rounded-lg transition-all duration-150 hover:shadow-[0_0_30px_rgba(255,50,50,0.35)]"
            >
              Get my competitor report - $9 →
            </Link>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 gap-10 items-start">

            {/* Left - form */}
            <div>
              <p className="text-red-accent text-xs font-semibold uppercase tracking-widest mb-3">Free breakdown</p>
              <h1 className="font-heading text-4xl md:text-5xl text-cream tracking-wide mb-4 leading-none">
                Is your competitor outranking you on Google?
              </h1>
              <p className="text-cream-muted text-sm leading-relaxed mb-6">
                Enter your email and we&apos;ll send you a breakdown of what the top local businesses do differently, the 3 moves that close a review gap, and how to ask for reviews without feeling awkward.
              </p>

              {/* Social proof */}
              <div className="flex gap-5 mb-7">
                <div>
                  <p className="font-heading text-2xl text-red-accent">Live</p>
                  <p className="text-cream-muted text-xs mt-0.5 leading-snug">Google review data for your market</p>
                </div>
                <div>
                  <p className="font-heading text-2xl text-red-accent">Free</p>
                  <p className="text-cream-muted text-xs mt-0.5 leading-snug">no card, lands in minutes</p>
                </div>
              </div>

              <form onSubmit={handleSubmit} className="space-y-3">
                <div>
                  <label htmlFor="email" className="block text-cream-muted text-xs uppercase tracking-widest mb-1.5">
                    Your email
                  </label>
                  <input
                    id="email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@yourbusiness.com"
                    className="w-full bg-cream-faint border border-cream-border rounded-lg px-4 py-3 text-cream placeholder:text-cream-muted/40 focus:outline-none focus:border-red-accent transition-colors"
                  />
                </div>

                {error && <p className="text-red-accent text-sm">{error}</p>}

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-red-accent hover:bg-red-hover disabled:opacity-60 text-white font-heading text-xl tracking-widest py-4 rounded-lg transition-all duration-150 hover:shadow-[0_0_30px_rgba(255,50,50,0.35)]"
                >
                  {loading ? 'Sending…' : 'Send me the breakdown →'}
                </button>

                <p className="text-cream-muted text-xs text-center">
                  No spam. Unsubscribe any time.
                </p>
              </form>

              <div className="mt-6 pt-6 border-t border-cream-border">
                <p className="text-cream-muted text-xs text-center">
                  Want live data on your actual competitor?{' '}
                  <Link href="/analyze" className="text-red-accent hover:underline">
                    Get the $9 report →
                  </Link>
                </p>
              </div>
            </div>

            {/* Right - live data preview */}
            <div>
              <p className="text-cream-muted text-xs uppercase tracking-widest font-semibold mb-3">
                Sample - this is the kind of data you&apos;ll understand
              </p>

              <div className="bg-cream-faint border border-cream-border rounded-xl p-5 space-y-4">
                {PREVIEW_STATS.map((b) => (
                  <div key={b.label} className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-cream text-sm font-semibold">{b.label}</span>
                      <span className={`font-heading text-2xl ${b.color}`}>{b.score}</span>
                    </div>
                    <div className="grid grid-cols-3 gap-2 text-xs">
                      <div className="bg-bg border border-cream-border rounded p-2 text-center">
                        <p className="text-cream-muted">Reviews</p>
                        <p className={`font-heading text-lg ${b.color}`}>{b.reviews}</p>
                      </div>
                      <div className="bg-bg border border-cream-border rounded p-2 text-center">
                        <p className="text-cream-muted">Rating</p>
                        <p className={`font-heading text-lg ${b.color}`}>{b.rating}★</p>
                      </div>
                      <div className="bg-bg border border-cream-border rounded p-2 text-center">
                        <p className="text-cream-muted">Per month</p>
                        <p className={`font-heading text-lg ${b.color}`}>{b.perMonth}</p>
                      </div>
                    </div>
                  </div>
                ))}

                <div className="border-t border-cream-border pt-3">
                  <p className="text-cream-muted text-xs text-center">
                    The gap above is a sample of the numbers customers see when they compare two listings.
                  </p>
                </div>
              </div>

              <div className="mt-4 bg-red-accent/10 border border-red-accent/20 rounded-xl p-4">
                <p className="text-cream text-sm font-semibold mb-1">What you&apos;ll get in the breakdown:</p>
                <ul className="space-y-1">
                  {[
                    'Where your rating and review count sit against the leader',
                    'The 3 moves that close the review gap fastest',
                    'How to ask for reviews without feeling awkward',
                  ].map(item => (
                    <li key={item} className="flex items-start gap-2 text-cream-muted text-xs">
                      <span className="text-red-accent mt-0.5 flex-shrink-0">→</span>
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            </div>

          </div>
        )}
      </div>
    </main>
  );
}
