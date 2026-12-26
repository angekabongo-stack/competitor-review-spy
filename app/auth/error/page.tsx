import Link from 'next/link';
import { redirect } from 'next/navigation';
import { createSupabaseServerClient } from '@/lib/supabase-server';
import { signedInRedirectPath } from '@/lib/auth-confirm';
import ResendConfirmationForm from '@/components/ResendConfirmationForm';

export const dynamic = 'force-dynamic';

async function signedInUser() {
  try {
    const supabase = createSupabaseServerClient();
    const { data } = await supabase.auth.getUser();
    return data.user;
  } catch {
    return null;
  }
}

export default async function AuthErrorPage() {
  const user = await signedInUser();
  if (user) redirect(signedInRedirectPath());

  return (
    <main className="min-h-screen bg-bg flex items-center">
      <div className="w-full max-w-md mx-auto px-6 py-16">
        <h1 className="font-heading text-5xl text-cream tracking-wide mb-3">
          Already confirmed or link expired?
        </h1>
        <p className="text-cream-muted text-sm leading-relaxed mb-8">
          This confirmation link is missing, expired, or was already used. If your email
          scanner or a first click already confirmed the account, logging in will work
          right away. Otherwise, request a fresh link below.
        </p>
        <Link
          href="/login"
          className="inline-flex items-center justify-center w-full bg-red-accent hover:bg-red-hover text-white font-heading text-2xl tracking-widest py-5 rounded-lg transition-all duration-150 mb-8"
        >
          Log in
        </Link>
        <ResendConfirmationForm />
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
