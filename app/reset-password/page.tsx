'use client';

import { FormEvent, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { createSupabaseBrowserClient } from '@/lib/supabase-browser';

export default function ResetPasswordPage() {
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [done, setDone] = useState(false);
  const router = useRouter();

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (password.length < 8) {
      setError('Password must be at least 8 characters.');
      return;
    }
    if (password !== confirm) {
      setError('Those passwords do not match.');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const supabase = createSupabaseBrowserClient();
      const { data, error: userError } = await supabase.auth.getUser();
      if (userError || !data.user) {
        setError('This reset link is invalid or expired. Request a new one.');
        return;
      }

      const { error: updateError } = await supabase.auth.updateUser({ password });
      if (updateError) {
        setError(updateError.message);
        return;
      }

      setDone(true);
      router.push('/dashboard');
      router.refresh();
    } catch {
      setError('We could not update the password. Request a new link and try again.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-bg flex items-center">
      <div className="w-full max-w-md mx-auto px-6 py-16">
        <h1 className="font-heading text-5xl text-cream tracking-wide mb-3">Choose a new password</h1>
        <p className="text-cream-muted text-sm mb-8">
          Use at least 8 characters. You will stay signed in after it saves.
        </p>
        {done ? (
          <p className="text-cream text-sm">Password updated. Taking you to your dashboard.</p>
        ) : (
          <form onSubmit={handleSubmit} noValidate className="space-y-5">
            <div>
              <label htmlFor="password" className="block text-sm font-semibold text-cream mb-2">
                New password
              </label>
              <input
                id="password"
                type="password"
                autoComplete="new-password"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  setError('');
                }}
                required
                minLength={8}
                className="w-full bg-cream-faint border border-cream-border rounded-lg px-4 py-3 text-cream focus:outline-none focus:border-red-accent transition-colors text-sm"
              />
            </div>
            <div>
              <label htmlFor="confirm" className="block text-sm font-semibold text-cream mb-2">
                Confirm password
              </label>
              <input
                id="confirm"
                type="password"
                autoComplete="new-password"
                value={confirm}
                onChange={(e) => {
                  setConfirm(e.target.value);
                  setError('');
                }}
                required
                minLength={8}
                className="w-full bg-cream-faint border border-cream-border rounded-lg px-4 py-3 text-cream focus:outline-none focus:border-red-accent transition-colors text-sm"
              />
            </div>
            {error && (
              <div className="space-y-2">
                <p className="text-red-accent text-sm">{error}</p>
                <Link href="/forgot-password" className="text-sm text-cream underline">
                  Request a new link
                </Link>
              </div>
            )}
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-red-accent hover:bg-red-hover disabled:opacity-60 text-white font-heading text-2xl tracking-widest py-5 rounded-lg transition-all"
            >
              {loading ? 'Saving…' : 'Save password'}
            </button>
          </form>
        )}
      </div>
    </main>
  );
}
