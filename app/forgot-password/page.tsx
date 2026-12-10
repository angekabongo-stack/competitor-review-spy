'use client';

import { FormEvent, useState } from 'react';
import Link from 'next/link';
import { createSupabaseBrowserClient } from '@/lib/supabase-browser';
import { authCallbackUrl } from '@/lib/site-url';

function isValidEmail(val: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val);
}

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!isValidEmail(email)) {
      setError('Please enter a valid email address.');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const supabase = createSupabaseBrowserClient();
      const { error: resetError } = await supabase.auth.resetPasswordForEmail(email.trim(), {
        redirectTo: authCallbackUrl('/reset-password'),
      });

      if (resetError && /rate/i.test(resetError.message)) {
        setError('Please wait a minute and try again.');
        return;
      }
      if (resetError && !/not found|not registered/i.test(resetError.message)) {
        setError('We could not send the email. Wait a minute and try again.');
        return;
      }
      setSent(true);
    } catch {
      setError('We could not send the email. Wait a minute and try again.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-bg flex items-center">
      <div className="w-full max-w-md mx-auto px-6 py-16">
        <h1 className="font-heading text-5xl text-cream tracking-wide mb-3">Forgot password?</h1>
        {sent ? (
          <p className="text-cream-muted text-sm leading-relaxed">
            If an account exists for {email.trim()}, we sent a link to choose a new password.
            The link opens this site and lets you set the password.
          </p>
        ) : (
          <>
            <p className="text-cream-muted text-sm mb-8">
              Enter your email and we will send a link to choose a new password.
            </p>
            <form onSubmit={handleSubmit} noValidate className="space-y-5">
              <div>
                <label htmlFor="email" className="block text-sm font-semibold text-cream mb-2">
                  Email
                </label>
                <input
                  id="email"
                  type="email"
                  autoComplete="email"
                  placeholder="you@yourbusiness.com"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    setError('');
                  }}
                  required
                  className="w-full bg-cream-faint border border-cream-border rounded-lg px-4 py-3 text-cream placeholder:text-cream-muted focus:outline-none focus:border-red-accent transition-colors text-sm"
                />
              </div>
              {error && <p className="text-red-accent text-sm">{error}</p>}
              <button
                type="submit"
                disabled={loading}
                className="w-full bg-red-accent hover:bg-red-hover disabled:opacity-60 text-white font-heading text-2xl tracking-widest py-5 rounded-lg transition-all"
              >
                {loading ? 'Sending…' : 'Send reset link'}
              </button>
            </form>
          </>
        )}
        <p className="text-center text-cream-muted text-sm mt-6">
          <Link href="/login" className="text-red-accent hover:underline">
            Back to log in
          </Link>
        </p>
      </div>
    </main>
  );
}
