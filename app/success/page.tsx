import Link from 'next/link';
import Script from 'next/script';
import { redirect } from 'next/navigation';
import AutoOpenReport from '@/components/AutoOpenReport';
import { getStripe } from '@/lib/stripe';

interface Props {
  searchParams: { session_id?: string };
}

async function paidCheckoutSession(sessionId: string): Promise<boolean> {
  try {
    const session = await getStripe().checkout.sessions.retrieve(sessionId);
    return session.payment_status === 'paid';
  } catch {
    return false;
  }
}

export default async function SuccessPage({ searchParams }: Props) {
  const sessionId = searchParams.session_id;

  if (!sessionId) redirect('/');

  const confirmed = await paidCheckoutSession(sessionId);

  if (!confirmed) {
    return (
      <main className="min-h-screen bg-bg flex items-center justify-center px-6">
        <div className="max-w-lg w-full text-center">
          <div className="inline-flex items-center gap-2 bg-red-accent/10 border border-red-accent/30 rounded-full px-4 py-1.5 mb-6">
            <span className="w-1.5 h-1.5 rounded-full bg-red-accent" />
            <span className="text-red-accent text-xs font-semibold uppercase tracking-widest">
              Payment not confirmed
            </span>
          </div>

          <h1 className="font-heading text-5xl md:text-6xl text-cream tracking-wide mb-4">
            We could not confirm this payment.
          </h1>

          <p className="text-cream-muted text-base leading-relaxed mb-8">
            This checkout session is missing, unpaid, or no longer valid. If you were charged,
            email us and we will sort it out. No purchase event was recorded.
          </p>

          <div className="space-y-3">
            <Link
              href="/analyze"
              className="block w-full bg-red-accent hover:bg-red-hover text-white font-heading text-2xl tracking-widest py-5 rounded-lg transition-all duration-150 hover:shadow-[0_0_30px_rgba(255,50,50,0.35)]"
            >
              Start a new report
            </Link>
            <Link
              href="/"
              className="block w-full text-center text-cream-muted hover:text-cream text-sm py-2 transition-colors"
            >
              Back to home
            </Link>
          </div>

          <p className="text-cream-muted text-xs mt-8">
            Questions?{' '}
            <a
              href="mailto:support@competitor-review-spy.com"
              className="text-red-accent hover:underline"
            >
              support@competitor-review-spy.com
            </a>
          </p>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-bg flex items-center justify-center px-6">
      {/* Facebook Pixel Purchase event fires once on this page */}
      <Script id="fb-purchase" strategy="afterInteractive">
        {`fbq('track', 'Purchase', { value: 9.00, currency: 'USD' });`}
      </Script>

      <div className="max-w-lg w-full text-center">

        {/* Celebration */}
        <div className="text-7xl mb-6" aria-hidden="true">🎉</div>

        <div className="inline-flex items-center gap-2 bg-green-positive/10 border border-green-positive/30 rounded-full px-4 py-1.5 mb-6">
          <span className="w-1.5 h-1.5 rounded-full bg-green-positive" />
          <span className="text-green-positive text-xs font-semibold uppercase tracking-widest">
            Payment confirmed
          </span>
        </div>

        <h1 className="font-heading text-5xl md:text-6xl text-cream tracking-wide mb-4">
          You&apos;re in.
        </h1>

        <p className="text-cream-muted text-base leading-relaxed mb-6">
          Your competitor report is ready. Click below to open it. A copy is also
          on its way to your inbox.
        </p>

        {/* Opens report in a new tab on click */}
        <AutoOpenReport sessionId={sessionId} />

        <div className="space-y-3 mt-2">
          <Link
            href="/login"
            className="block w-full bg-red-accent hover:bg-red-hover text-white font-heading text-2xl tracking-widest py-5 rounded-lg transition-all duration-150 hover:shadow-[0_0_30px_rgba(255,50,50,0.35)]"
          >
            Go to Dashboard
          </Link>

          <Link
            href="/"
            className="block w-full text-center text-cream-muted hover:text-cream text-sm py-2 transition-colors"
          >
            ← Back to home
          </Link>
        </div>

        <p className="text-cream-muted text-xs mt-8">
          Report not showing?{' '}
          <a
            href={`/results?session_id=${sessionId}`}
            target="_blank"
            rel="noopener noreferrer"
            className="text-red-accent hover:underline"
          >
            Open it here
          </a>
          {' '}· Questions?{' '}
          <a
            href="mailto:support@competitor-review-spy.com"
            className="text-red-accent hover:underline"
          >
            support@competitor-review-spy.com
          </a>
        </p>
      </div>
    </main>
  );
}
