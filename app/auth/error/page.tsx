import Link from 'next/link';

export default function AuthErrorPage() {
  return (
    <main className="min-h-screen bg-bg flex items-center">
      <div className="w-full max-w-md mx-auto px-6 py-16">
        <h1 className="font-heading text-5xl text-cream tracking-wide mb-3">
          Confirmation link did not work
        </h1>
        <p className="text-cream-muted text-sm leading-relaxed mb-8">
          The link is missing, expired, or was already used. Log in and send a new confirmation email.
        </p>
        <Link
          href="/login"
          className="inline-flex items-center justify-center w-full bg-red-accent hover:bg-red-hover text-white font-heading text-2xl tracking-widest py-5 rounded-lg transition-all duration-150"
        >
          Go to log in
        </Link>
        <p className="text-center text-cream-muted text-sm mt-6">
          Need an account?{' '}
          <Link href="/signup" className="text-red-accent hover:underline">
            Sign up
          </Link>
        </p>
      </div>
    </main>
  );
}
