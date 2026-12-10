import type { ReactNode } from 'react';
import { businessMailingAddress } from '@/lib/email-marketing';

export const LEGAL_UPDATED = 'December 10, 2026';

export function LegalDocument({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <main className="min-h-screen bg-bg">
      <article className="max-w-3xl mx-auto px-6 py-16">
        <h1 className="font-heading text-5xl text-cream tracking-wide mb-3">{title}</h1>
        <p className="text-cream-muted text-sm mb-10">Last updated {LEGAL_UPDATED}</p>
        <div className="space-y-8 text-sm leading-relaxed text-cream-muted">{children}</div>
      </article>
    </main>
  );
}

export function LegalSection({
  heading,
  children,
}: {
  heading: string;
  children: ReactNode;
}) {
  return (
    <section className="space-y-3">
      <h2 className="text-base font-semibold text-cream">{heading}</h2>
      {children}
    </section>
  );
}

export function ContactBlock() {
  const address = businessMailingAddress();
  return (
    <>
      <p>
        Email{' '}
        <a href="mailto:support@competitor-review-spy.com" className="text-red-accent hover:underline">
          support@competitor-review-spy.com
        </a>
        .
      </p>
      {address ? <p className="whitespace-pre-line">{address}</p> : null}
    </>
  );
}
