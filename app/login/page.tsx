'use client';

import { useState, FormEvent } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { createSupabaseBrowserClient } from '@/lib/supabase-browser';
import { authCallbackUrl } from '@/lib/site-url';

function isValidEmail(val: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val);
}

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [unconfirmed, setUnconfirmed] = useState(false);
  const [resending, setResending] = useState(false);
  const [resendNote, setResendNote] = useState('');
  const router = useRouter();

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();

    if (!isValidEmail(email)) { setError('Please enter a valid email address.'); return; }
    if (!password) { setError('Please enter your password.'); return; }

    setLoading(true);
    setError('');

    let supabase;
    try {
      supabase = createSupabaseBrowserClient();
    } catch {
      setError('Sign-in is unavailable right now. Please try again later.');
      setLoading(false);
      return;
    }

    const { error: authError } = await supabase.auth.signInWithPassword({ email, password });

    if (authError) {
      const code = (authError as { code?: string }).code;
      const needsConfirm =
        code === 'email_not_confirmed' ||
        /email not confirmed/i.test(authError.message);
      setUnconfirmed(needsConfirm);
      setResendNote('');
      setError(
        needsConfirm
          ? 'Confirm your email before you log in. Check your inbox for the link we sent at signup, or send it again.'
          : authError.message === 'Invalid login credentials'
            ? 'Incorrect email or password.'
            : authError.message
      );
      setLoading(false);
      return;
    }

    router.push('/dashboard');
    router.refresh();
  }

  async function resendConfirmation() {
    setResending(true);
    setResendNote('');
    try {
      const supabase = createSupabaseBrowserClient();
      const { error: resendError } = await supabase.auth.resend({
        type: 'signup',
        email,
        options: { emailRedirectTo: authCallbackUrl() },
      });
      setResendNote(
        resendError
          ? 'We could not send the email. Wait a minute and try again.'
          : 'Confirmation email sent. Check your inbox.'
      );
    } catch {
      setResendNote('We could not send the email. Wait a minute and try again.');
    } finally {
      setResending(false);
    }
  }

  return (
    <main className="min-h-screen bg-bg flex items-center">
      <div className="w-full max-w-md mx-auto px-6 py-16">
        <div className="mb-10">
          <h1 className="font-heading text-5xl text-cream tracking-wide mb-3">
            Welcome back
          </h1>
          <p className="text-cream-muted text-sm">
            Log in to view your reports and dashboard.
          </p>
        </div>

        <form onSubmit={handleSubmit} noValidate className="space-y-5">
          <div>
            <label className="block text-sm font-semibold text-cream mb-2">
              Email
            </label>
            <input
              type="email"
              placeholder="you@yourbusiness.com"
              value={email}
              onChange={(e) => { setEmail(e.target.value); setError(''); setUnconfirmed(false); setResendNote(''); }}
              required
              className="w-full bg-cream-faint border border-cream-border rounded-lg px-4 py-3 text-cream placeholder:text-cream-muted focus:outline-none focus:border-red-accent transition-colors text-sm"
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="block text-sm font-semibold text-cream">
                Password
              </label>
              <Link href="/forgot-password" className="text-sm text-red-accent hover:underline">
                Forgot password?
              </Link>
            </div>
            <input
              type="password"
              placeholder="Your password"
              value={password}
              onChange={(e) => { setPassword(e.target.value); setError(''); }}
              required
              className="w-full bg-cream-faint border border-cream-border rounded-lg px-4 py-3 text-cream placeholder:text-cream-muted focus:outline-none focus:border-red-accent transition-colors text-sm"
            />
          </div>

          {error && (
            <div className="bg-red-accent/10 border border-red-accent/40 rounded-lg px-4 py-3 space-y-3">
              <p className="text-red-accent text-sm">{error}</p>
              {unconfirmed && (
                <button
                  type="button"
                  onClick={resendConfirmation}
                  disabled={resending || !email}
                  className="text-sm font-semibold text-cream underline disabled:opacity-60"
                >
                  {resending ? 'Sending…' : 'Resend confirmation email'}
                </button>
              )}
              {resendNote && <p className="text-cream text-sm">{resendNote}</p>}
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
                Logging in…
              </>
            ) : (
              'Log in'
            )}
          </button>

          <p className="text-center text-cream-muted text-sm">
            Don&apos;t have an account?{' '}
            <Link href="/signup" className="text-red-accent hover:underline">
              Sign up
            </Link>
          </p>
        </form>
      </div>
    </main>
  );
}
