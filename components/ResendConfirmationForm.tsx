'use client';

import { FormEvent, useState } from 'react';

function isValidEmail(val: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val);
}

export default function ResendConfirmationForm() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [note, setNote] = useState('');
  const [error, setError] = useState('');

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!isValidEmail(email.trim())) {
      setError('Please enter a valid email address.');
      return;
    }

    setLoading(true);
    setError('');
    setNote('');

    try {
      const res = await fetch('/api/auth/resend-confirmation', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim() }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error ?? 'We could not send the email. Wait a minute and try again.');
        return;
      }
      setNote('If that email still needs confirming, we sent a new link. Check your inbox.');
    } catch {
      setError('We could not send the email. Wait a minute and try again.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-3">
      <label htmlFor="resend-email" className="block text-sm font-semibold text-cream">
        Resend confirmation email
      </label>
      <input
        id="resend-email"
        type="email"
        autoComplete="email"
        placeholder="you@yourbusiness.com"
        value={email}
        onChange={(e) => {
          setEmail(e.target.value);
          setError('');
          setNote('');
        }}
        className="w-full bg-cream-faint border border-cream-border rounded-lg px-4 py-3 text-cream placeholder:text-cream-muted focus:outline-none focus:border-red-accent transition-colors text-sm"
      />
      <button
        type="submit"
        disabled={loading}
        className="w-full border border-cream-border hover:border-cream text-cream font-semibold py-3 rounded-lg transition-colors disabled:opacity-60"
      >
        {loading ? 'Sending…' : 'Send a new confirmation link'}
      </button>
      {error && <p className="text-red-accent text-sm">{error}</p>}
      {note && <p className="text-cream text-sm">{note}</p>}
    </form>
  );
}
