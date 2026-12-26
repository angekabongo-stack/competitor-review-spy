'use client';

import { useState, FormEvent, useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import PlaceAutocomplete, { type SelectedPlace } from '@/components/PlaceAutocomplete';
import { placeIdMapsUrl } from '@/lib/google-places';

const INDUSTRIES = [
  'Restaurant / Food & Beverage',
  'Retail',
  'Healthcare / Medical',
  'Professional Services',
  'Home Services',
  'Automotive',
  'Beauty / Wellness / Spa',
  'Hospitality / Hotel',
  'Real Estate',
  'Legal',
  'Fitness',
  'Other',
];

interface FormState {
  city: string;
  business_url: string;
  competitor_1: string;
  competitor_2: string;
  competitor_3: string;
  industry: string;
  email: string;
}

const EMPTY: FormState = {
  city: '',
  business_url: '',
  competitor_1: '',
  competitor_2: '',
  competitor_3: '',
  industry: '',
  email: '',
};

function isValidEmail(val: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val);
}

function lookupValue(text: string, selected: SelectedPlace | null): string {
  if (selected) return placeIdMapsUrl(selected.placeId);
  return text.trim();
}

export default function AnalyzePage() {
  return (
    <Suspense>
      <AnalyzeForm />
    </Suspense>
  );
}

function AnalyzeForm() {
  const searchParams = useSearchParams();
  const [form, setForm] = useState<FormState>(EMPTY);
  const [businessPlace, setBusinessPlace] = useState<SelectedPlace | null>(null);
  const [competitorPlaces, setCompetitorPlaces] = useState<(SelectedPlace | null)[]>([
    null,
    null,
    null,
  ]);
  const [reviewReplyOptIn, setReviewReplyOptIn] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Pre-fill from free-report, spy-report, or signup confirmation redirects
  useEffect(() => {
    const emailParam       = searchParams.get('email');
    const businessUrlParam = searchParams.get('business_url');
    const competitor1      = searchParams.get('competitor_1');
    const competitor2      = searchParams.get('competitor_2');
    const competitor3      = searchParams.get('competitor_3');
    const industryParam    = searchParams.get('industry');
    const cityParam        = searchParams.get('city');
    setForm((prev) => ({
      ...prev,
      email: emailParam || prev.email,
      city: cityParam || prev.city,
      business_url: businessUrlParam || prev.business_url,
      competitor_1: competitor1 || prev.competitor_1,
      competitor_2: competitor2 || prev.competitor_2,
      competitor_3: competitor3 || prev.competitor_3,
      industry: industryParam || prev.industry,
    }));
  }, [searchParams]);

  function update(field: keyof FormState) {
    return (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
      setForm((prev) => ({ ...prev, [field]: e.target.value }));
      setError('');
    };
  }

  function setCompetitorValue(index: number, value: string) {
    const field = (`competitor_${index + 1}` as 'competitor_1' | 'competitor_2' | 'competitor_3');
    setForm((prev) => ({ ...prev, [field]: value }));
    setCompetitorPlaces((prev) => {
      const next = [...prev];
      next[index] = null;
      return next;
    });
    setError('');
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();

    const businessValue = lookupValue(form.business_url, businessPlace);
    const competitorValues = [
      lookupValue(form.competitor_1, competitorPlaces[0]),
      lookupValue(form.competitor_2, competitorPlaces[1]),
      lookupValue(form.competitor_3, competitorPlaces[2]),
    ];

    if (businessValue.length < 2) {
      setError('Please enter your business name and pick the matching Google listing.');
      return;
    }
    if (competitorValues[0].length < 2) {
      setError('Please enter Competitor 1 and pick the matching Google listing.');
      return;
    }
    if (!form.industry) {
      setError('Please select your industry.');
      return;
    }
    if (!isValidEmail(form.email)) {
      setError('Please enter a valid email address.');
      return;
    }

    const competitor_urls = competitorValues.filter((value) => value.length >= 2);
    const competitorPlaceIds = [
      competitorPlaces[0]?.placeId ?? '',
      competitorPlaces[1]?.placeId ?? '',
      competitorPlaces[2]?.placeId ?? '',
    ].slice(0, competitor_urls.length);

    setLoading(true);
    try {
      const res = await fetch('/api/create-checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          business_url: businessValue,
          competitor_urls,
          industry: form.industry,
          email: form.email,
          reviewreply_opt_in: reviewReplyOptIn,
          city: form.city.trim(),
          businessPlaceId: businessPlace?.placeId ?? '',
          competitorPlaceIds,
        }),
      });

      const data = await res.json();

      if (!res.ok || !data.checkoutUrl) {
        setError(data.error ?? 'Something went wrong. Please try again.');
        setLoading(false);
        return;
      }

      // Facebook Pixel InitiateCheckout fires just before Stripe redirect
      if (typeof window !== 'undefined' && (window as any).fbq) {
        (window as any).fbq('track', 'InitiateCheckout', { value: 9.00, currency: 'USD' });
      }
      window.location.href = data.checkoutUrl;
    } catch {
      setError('Network error. Please check your connection and try again.');
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-bg">
      <div className="max-w-2xl mx-auto px-6 py-16 pb-28">
        <div className="mb-10">
          <h1 className="font-heading text-5xl md:text-6xl text-cream tracking-wide mb-3">
            Find your listings
          </h1>
          <p className="text-cream-muted text-base">
            Search your business and up to 3 competitors, then pick the exact Google listing.
            We pull live review data and generate your report after payment.
          </p>
        </div>

        <form onSubmit={handleSubmit} noValidate className="space-y-6">
          <div>
            <label className="block text-sm font-semibold text-cream mb-2">
              City or area
            </label>
            <input
              type="text"
              placeholder="Whitby, ON"
              value={form.city}
              onChange={update('city')}
              className="w-full bg-cream-faint border border-cream-border rounded-lg px-4 py-3 text-cream placeholder:text-cream-muted focus:outline-none focus:border-red-accent transition-colors text-sm"
            />
            <p className="text-cream-muted text-xs mt-1">
              Adding a city keeps Google results close to the right storefront.
            </p>
          </div>

          <PlaceAutocomplete
            label="Your business"
            required
            value={form.business_url}
            city={form.city}
            selected={businessPlace}
            placeholder="Whitby Dental Care"
            onValueChange={(value) => {
              setForm((prev) => ({ ...prev, business_url: value }));
              setBusinessPlace(null);
              setError('');
            }}
            onSelect={(place) => {
              setBusinessPlace(place);
              setForm((prev) => ({ ...prev, business_url: place.name }));
              setError('');
            }}
            onClear={() => {
              setBusinessPlace(null);
              setForm((prev) => ({ ...prev, business_url: '' }));
            }}
          />

          <div className="border border-cream-border rounded-xl p-5 space-y-4">
            <h2 className="font-semibold text-cream text-sm uppercase tracking-widest">
              Competitors <span className="text-red-accent">*</span>
            </h2>

            {[
              { index: 0, label: 'Competitor 1', required: true },
              { index: 1, label: 'Competitor 2', required: false },
              { index: 2, label: 'Competitor 3', required: false },
            ].map(({ index, label, required }) => {
              const field = (`competitor_${index + 1}` as 'competitor_1' | 'competitor_2' | 'competitor_3');
              return (
                <PlaceAutocomplete
                  key={field}
                  label={label}
                  required={required}
                  optional={!required}
                  value={form[field]}
                  city={form.city}
                  selected={competitorPlaces[index]}
                  placeholder="Competitor business name"
                  onValueChange={(value) => setCompetitorValue(index, value)}
                  onSelect={(place) => {
                    setCompetitorPlaces((prev) => {
                      const next = [...prev];
                      next[index] = place;
                      return next;
                    });
                    setForm((prev) => ({ ...prev, [field]: place.name }));
                    setError('');
                  }}
                  onClear={() => {
                    setCompetitorPlaces((prev) => {
                      const next = [...prev];
                      next[index] = null;
                      return next;
                    });
                    setForm((prev) => ({ ...prev, [field]: '' }));
                  }}
                />
              );
            })}
          </div>

          <div>
            <label className="block text-sm font-semibold text-cream mb-2">
              Industry <span className="text-red-accent">*</span>
            </label>
            <select
              value={form.industry}
              onChange={update('industry')}
              required
              className="w-full bg-bg border border-cream-border rounded-lg px-4 py-3 text-cream focus:outline-none focus:border-red-accent transition-colors text-sm appearance-none"
              style={{ colorScheme: 'dark' }}
            >
              <option value="" className="bg-bg text-cream-muted">Select your industry…</option>
              {INDUSTRIES.map((ind) => (
                <option key={ind} value={ind} className="bg-bg text-cream">
                  {ind}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-semibold text-cream mb-2">
              Your email <span className="text-red-accent">*</span>
            </label>
            <input
              type="email"
              placeholder="you@yourbusiness.com"
              value={form.email}
              onChange={update('email')}
              required
              className="w-full bg-cream-faint border border-cream-border rounded-lg px-4 py-3 text-cream placeholder:text-cream-muted focus:outline-none focus:border-red-accent transition-colors text-sm"
            />
            <p className="text-cream-muted text-xs mt-1">
              Your report and a follow-up with growth tips will be sent here.
            </p>
          </div>

          <label className="flex items-start gap-3 text-sm text-cream-muted">
            <input
              type="checkbox"
              checked={reviewReplyOptIn}
              onChange={(e) => setReviewReplyOptIn(e.target.checked)}
              className="mt-1"
            />
            <span>
              Email me about ReviewReply AI, a separate tool for drafting review replies. Leave this
              unchecked if you only want Competitor Review Spy emails.
            </span>
          </label>

          {error && (
            <div className="bg-red-accent/10 border border-red-accent/40 rounded-lg px-4 py-3">
              <p className="text-red-accent text-sm">{error}</p>
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-red-accent hover:bg-red-hover disabled:opacity-60 disabled:cursor-not-allowed text-white font-heading text-2xl tracking-widest py-5 rounded-lg transition-all duration-150 hover:shadow-[0_0_30px_rgba(255,50,50,0.35)] active:scale-[0.99] flex items-center justify-center gap-3"
          >
            {loading ? (
              <>
                <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                Setting up checkout…
              </>
            ) : (
              <>
                Get my report
                <span className="bg-white/20 rounded px-2.5 py-0.5 text-base font-body font-bold">
                  $9
                </span>
              </>
            )}
          </button>

          <p className="text-center text-cream-muted text-xs">
            Secure payment via Stripe · One-time charge · No subscription
          </p>
          <p className="text-center text-cream-muted text-xs">
            Refund only if the report fails or has an error.
          </p>
          <p className="text-center text-cream-muted text-xs">
            By paying you agree to the{' '}
            <Link href="/terms" className="text-red-accent hover:underline">Terms of service</Link>
            {' '}and{' '}
            <Link href="/privacy" className="text-red-accent hover:underline">Privacy policy</Link>.
          </p>
        </form>
      </div>
    </main>
  );
}
