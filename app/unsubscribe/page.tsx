import type { Metadata } from 'next';
import Link from 'next/link';
import { unsubscribeMarketing } from '@/lib/email-audience';
import { readUnsubscribeToken } from '@/lib/unsubscribe-token';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Unsubscribe',
  robots: { index: false, follow: false },
};

export default async function UnsubscribePage({
  searchParams,
}: {
  searchParams: { token?: string };
}) {
  const email = readUnsubscribeToken(searchParams.token ?? '');

  if (!email) {
    return (
      <main className="min-h-screen bg-bg flex items-center">
        <div className="w-full max-w-lg mx-auto px-6 py-16">
          <h1 className="font-heading text-5xl text-cream tracking-wide mb-3">
            This link does not work
          </h1>
          <p className="text-cream-muted text-sm leading-relaxed mb-6">
            The unsubscribe link is missing or no longer valid. Email{' '}
            <a href="mailto:support@competitor-review-spy.com" className="text-red-accent hover:underline">
              support@competitor-review-spy.com
            </a>{' '}
            and we will remove you.
          </p>
          <Link href="/" className="text-sm text-red-accent hover:underline">
            Back to the home page
          </Link>
        </div>
      </main>
    );
  }

  const result = await unsubscribeMarketing(email);

  return (
    <main className="min-h-screen bg-bg flex items-center">
      <div className="w-full max-w-lg mx-auto px-6 py-16">
        <h1 className="font-heading text-5xl text-cream tracking-wide mb-3">
          {result.ok ? 'You are unsubscribed' : 'We could not update that yet'}
        </h1>
        <p className="text-cream-muted text-sm leading-relaxed mb-6">
          {result.ok
            ? `${email} will not get more marketing email from Competitor Review Spy. A report you already bought can still be delivered.`
            : 'Something went wrong while we saved your unsubscribe. Open the link again in a minute, or email support@competitor-review-spy.com.'}
        </p>
        <Link href="/" className="text-sm text-red-accent hover:underline">
          Back to the home page
        </Link>
      </div>
    </main>
  );
}
