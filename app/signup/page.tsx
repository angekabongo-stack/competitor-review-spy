'use client';

import { useState, FormEvent } from 'react';
import Link from 'next/link';
import { createSupabaseBrowserClient } from '@/lib/supabase-browser';
import { authCallbackUrl } from '@/lib/site-url';
import { pendingReportMetadata } from '@/lib/pending-report';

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
  name: string;
  email: string;
  password: string;
  business_url: string;
  competitor_1: string;
  competitor_2: string;
  competitor_3: string;
  industry: string;
}

const EMPTY: FormState = {
  name: '',
  email: '',
  password: '',
  business_url: '',
  competitor_1: '',
  competitor_2: '',
  competitor_3: '',
  industry: '',
};

function isValidUrl(val: string) {
  try { new URL(val); return true; } catch { return false; }
}

function isValidEmail(val: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val);
}

export default function SignupPage() {
  const [form, setForm] = useState<FormState>(EMPTY);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [confirmEmail, setConfirmEmail] = useState<string | null>(null);

  function update(field: keyof FormState) {
    return (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
      setForm((prev) => ({ ...prev, [field]: e.target.value }));
      setError('');
    };
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();

    if (!form.name.trim()) { setError('Please enter your name.'); return; }
    if (!isValidEmail(form.email)) { setError('Please enter a valid email address.'); return; }
    if (form.password.length < 8) { setError('Password must be at least 8 characters.'); return; }
    if (!isValidUrl(form.business_url)) { setError('Please enter a valid Google Business URL for your business.'); return; }
    if (!isValidUrl(form.competitor_1)) { setError('Please enter a valid URL for Competitor 1.'); return; }
    if (form.competitor_2 && !isValidUrl(form.competitor_2)) { setError('Competitor 2 URL is invalid.'); return; }
    if (form.competitor_3 && !isValidUrl(form.competitor_3)) { setError('Competitor 3 URL is invalid.'); return; }
    if (!form.industry) { setError('Please select your industry.'); return; }

    setLoading(true);

    let supabase;
    try {
      supabase = createSupabaseBrowserClient();
    } catch {
      setError('Sign-up is unavailable right now. Please try again later.');
      setLoading(false);
      return;
    }

    // 1. Create Supabase auth account
    const pendingReport = pendingReportMetadata({
      business_url: form.business_url,
      competitor_1: form.competitor_1,
      competitor_2: form.competitor_2,
      competitor_3: form.competitor_3,
      industry: form.industry,
    });

    const { data: authData, error: authError } = await supabase.auth.signUp({
      email: form.email,
      password: form.password,
      options: {
        data: { name: form.name, ...pendingReport },
        emailRedirectTo: authCallbackUrl(),
      },
    });

    if (authError) {
      setError(authError.message);
      setLoading(false);
      return;
    }

    // Confirmation off: Supabase returns a session and checkout can attach the user.
    // Confirmation on: there is no session yet, so do not start checkout.
    if (!authData.session) {
      setConfirmEmail(form.email);
      setLoading(false);
      return;
    }

    // 2. Create Stripe checkout session. The API attaches the signed-in user from the session cookie.
    const competitor_urls = [form.competitor_1, form.competitor_2, form.competitor_3].filter(Boolean);

    try {
      const res = await fetch('/api/create-checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          business_url: form.business_url,
          competitor_urls,
          industry: form.industry,
          email: form.email,
        }),
      });

      const data = await res.json();

      if (!res.ok || !data.checkoutUrl) {
        setError(data.error ?? 'Something went wrong. Please try again.');
        setLoading(false);
        return;
      }

      window.location.href = data.checkoutUrl;
    } catch {
      setError('Network error. Please check your connection and try again.');
      setLoading(false);
    }
  }

  if (confirmEmail) {
    return (
      <main className="min-h-screen bg-bg flex items-center">
        <div className="w-full max-w-lg mx-auto px-6 py-16">
          <h1 className="font-heading text-5xl text-cream tracking-wide mb-3">
            Check your email to confirm
          </h1>
          <p className="text-cream-muted text-base leading-relaxed mb-4">
            We sent a confirmation link to <span className="text-cream">{confirmEmail}</span>.
            Open it to finish creating your account.
          </p>
          <p className="text-cream-muted text-sm leading-relaxed mb-8">
            After you confirm, we will bring back the business and competitor URLs you entered so you can complete the $9 checkout. If you already have an account, log in instead.
          </p>
          <Link
            href="/login"
            className="inline-flex items-center justify-center w-full bg-red-accent hover:bg-red-hover text-white font-heading text-2xl tracking-widest py-5 rounded-lg transition-all duration-150"
          >
            Go to log in
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-bg">
      <div className="max-w-2xl mx-auto px-6 py-16">
        <div className="mb-10">
          <h1 className="font-heading text-5xl md:text-6xl text-cream tracking-wide mb-3">
            Create your account
          </h1>
          <p className="text-cream-muted text-base">
            Enter your details and competitor URLs below. Create your account first. If email confirmation is required, you will finish the $9 checkout after you confirm. One-time, no subscription.
          </p>
        </div>

        <form onSubmit={handleSubmit} noValidate className="space-y-6">

          {/* Account details */}
          <div className="border border-cream-border rounded-xl p-5 space-y-4">
            <h2 className="font-semibold text-cream text-sm uppercase tracking-widest">
              Your account
            </h2>

            <div>
              <label className="block text-sm text-cream-muted mb-1.5">
                Full name <span className="text-red-accent">*</span>
              </label>
              <input
                type="text"
                placeholder="Jane Smith"
                value={form.name}
                onChange={update('name')}
                required
                className="w-full bg-cream-faint border border-cream-border rounded-lg px-4 py-3 text-cream placeholder:text-cream-muted focus:outline-none focus:border-red-accent transition-colors text-sm"
              />
            </div>

            <div>
              <label className="block text-sm text-cream-muted mb-1.5">
                Email <span className="text-red-accent">*</span>
              </label>
              <input
                type="email"
                placeholder="you@yourbusiness.com"
                value={form.email}
                onChange={update('email')}
                required
                className="w-full bg-cream-faint border border-cream-border rounded-lg px-4 py-3 text-cream placeholder:text-cream-muted focus:outline-none focus:border-red-accent transition-colors text-sm"
              />
            </div>

            <div>
              <label className="block text-sm text-cream-muted mb-1.5">
                Password <span className="text-red-accent">*</span>
              </label>
              <input
                type="password"
                placeholder="Min. 8 characters"
                value={form.password}
                onChange={update('password')}
                required
                minLength={8}
                className="w-full bg-cream-faint border border-cream-border rounded-lg px-4 py-3 text-cream placeholder:text-cream-muted focus:outline-none focus:border-red-accent transition-colors text-sm"
              />
            </div>
          </div>

          {/* Business URL */}
          <div>
            <label className="block text-sm font-semibold text-cream mb-2">
              Your Google Business URL <span className="text-red-accent">*</span>
            </label>
            <input
              type="url"
              placeholder="https://www.google.com/maps/place/your-business/..."
              value={form.business_url}
              onChange={update('business_url')}
              required
              className="w-full bg-cream-faint border border-cream-border rounded-lg px-4 py-3 text-cream placeholder:text-cream-muted focus:outline-none focus:border-red-accent transition-colors text-sm"
            />
            <p className="text-cream-muted text-xs mt-1">
              Search your business on Google Maps and copy the URL from the browser bar.
            </p>
          </div>

          {/* Competitors */}
          <div className="border border-cream-border rounded-xl p-5 space-y-4">
            <h2 className="font-semibold text-cream text-sm uppercase tracking-widest">
              Competitors <span className="text-red-accent">*</span>
            </h2>
            {[
              { field: 'competitor_1' as const, label: 'Competitor 1', required: true },
              { field: 'competitor_2' as const, label: 'Competitor 2', required: false },
              { field: 'competitor_3' as const, label: 'Competitor 3', required: false },
            ].map(({ field, label, required }) => (
              <div key={field}>
                <label className="block text-sm text-cream-muted mb-1.5">
                  {label}{' '}
                  {required ? (
                    <span className="text-red-accent">*</span>
                  ) : (
                    <span className="text-cream-muted">(optional)</span>
                  )}
                </label>
                <input
                  type="url"
                  placeholder="https://www.google.com/maps/place/competitor/..."
                  value={form[field]}
                  onChange={update(field)}
                  className="w-full bg-cream-faint border border-cream-border rounded-lg px-4 py-3 text-cream placeholder:text-cream-muted focus:outline-none focus:border-red-accent transition-colors text-sm"
                />
              </div>
            ))}
          </div>

          {/* Industry */}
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
                <option key={ind} value={ind} className="bg-bg text-cream">{ind}</option>
              ))}
            </select>
          </div>

          {/* Error */}
          {error && (
            <div className="bg-red-accent/10 border border-red-accent/40 rounded-lg px-4 py-3">
              <p className="text-red-accent text-sm">{error}</p>
            </div>
          )}

          {/* Submit */}
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-red-accent hover:bg-red-hover disabled:opacity-60 disabled:cursor-not-allowed text-white font-heading text-2xl tracking-widest py-5 rounded-lg transition-all duration-150 hover:shadow-[0_0_30px_rgba(255,50,50,0.35)] active:scale-[0.99] flex items-center justify-center gap-3"
          >
            {loading ? (
              <>
                <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                Setting up your account…
              </>
            ) : (
              <>Create account</>
            )}
          </button>

          <p className="text-center text-cream-muted text-xs">
            Secure payment via Stripe · One-time charge · No subscription
          </p>
          <p className="text-center text-cream-muted text-xs">
            By creating an account you agree to the{' '}
            <Link href="/terms" className="text-red-accent hover:underline">Terms of service</Link>
            {' '}and{' '}
            <Link href="/privacy" className="text-red-accent hover:underline">Privacy policy</Link>.
          </p>

          <p className="text-center text-cream-muted text-sm">
            Already have an account?{' '}
            <Link href="/login" className="text-red-accent hover:underline">
              Log in
            </Link>
          </p>
        </form>
      </div>
    </main>
  );
}
