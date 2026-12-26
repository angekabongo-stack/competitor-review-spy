import Link from 'next/link';
import { redirect } from 'next/navigation';
import { createSupabaseServerClient } from '@/lib/supabase-server';
import {
  confirmButtonLabel,
  confirmHeading,
  hasConfirmSecret,
  signedInRedirectPath,
} from '@/lib/auth-confirm';
import ResendConfirmationForm from '@/components/ResendConfirmationForm';

export const dynamic = 'force-dynamic';

interface Props {
  searchParams: {
    token_hash?: string;
    code?: string;
    type?: string;
    next?: string;
  };
}

async function signedInUser() {
  try {
    const supabase = createSupabaseServerClient();
    const { data } = await supabase.auth.getUser();
    return data.user;
  } catch {
    return null;
  }
}

export default async function ConfirmEmailPage({ searchParams }: Props) {
  const user = await signedInUser();
  if (user) redirect(signedInRedirectPath());

  const tokenHash = searchParams.token_hash?.trim() ?? '';
  const code = searchParams.code?.trim() ?? '';
  const type = searchParams.type?.trim() ?? 'signup';
  const next = searchParams.next?.trim() ?? '';

  if (!hasConfirmSecret(tokenHash, code)) {
    return (
      <main className="min-h-screen bg-bg flex items-center">
        <div className="w-full max-w-md mx-auto px-6 py-16">
          <h1 className="font-heading text-5xl text-cream tracking-wide mb-3">
            Already confirmed or link expired?
          </h1>
          <p className="text-cream-muted text-sm leading-relaxed mb-8">
            If your email scanner or a first click already confirmed the account, logging in
            will work right away. You can also request a fresh confirmation link below.
          </p>
          <Link
            href="/login"
            className="inline-flex items-center justify-center w-full bg-red-accent hover:bg-red-hover text-white font-heading text-2xl tracking-widest py-5 rounded-lg transition-all duration-150 mb-8"
          >
            Log in
          </Link>
          <ResendConfirmationForm />
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-bg flex items-center">
      <div className="w-full max-w-md mx-auto px-6 py-16">
        <h1 className="font-heading text-5xl text-cream tracking-wide mb-3">
          {confirmHeading(type)}
        </h1>
        <p className="text-cream-muted text-sm leading-relaxed mb-8">
          Click the button below to finish. Email security scanners sometimes open links
          automatically, so we wait for you to confirm before using this one-time link.
        </p>
        <form method="POST" action="/api/auth/confirm" className="space-y-4">
          {tokenHash ? <input type="hidden" name="token_hash" value={tokenHash} /> : null}
          {code ? <input type="hidden" name="code" value={code} /> : null}
          <input type="hidden" name="type" value={type} />
          {next ? <input type="hidden" name="next" value={next} /> : null}
          <button
            type="submit"
            className="w-full bg-red-accent hover:bg-red-hover text-white font-heading text-2xl tracking-widest py-5 rounded-lg transition-all duration-150 hover:shadow-[0_0_30px_rgba(255,50,50,0.35)]"
          >
            {confirmButtonLabel(type)}
          </button>
        </form>
        <p className="text-center text-cream-muted text-sm mt-6">
          Already confirmed?{' '}
          <Link href="/login" className="text-red-accent hover:underline">
            Log in
          </Link>
        </p>
      </div>
    </main>
  );
}
