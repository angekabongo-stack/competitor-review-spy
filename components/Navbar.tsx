'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { createSupabaseBrowserClient } from '@/lib/supabase-browser';
import type { SupabaseClient, User } from '@supabase/supabase-js';

export default function Navbar() {
  const [user, setUser] = useState<User | null>(null);
  const [ready, setReady] = useState(false);
  const router = useRouter();
  const supabaseRef = useRef<SupabaseClient | null>(null);

  useEffect(() => {
    let subscription: { unsubscribe: () => void } | null = null;
    try {
      const supabase = createSupabaseBrowserClient();
      supabaseRef.current = supabase;
      supabase.auth.getUser().then(({ data: { user } }) => {
        setUser(user);
        setReady(true);
      });
      const { data } = supabase.auth.onAuthStateChange((_event, session) => {
        setUser(session?.user ?? null);
      });
      subscription = data.subscription;
    } catch {
      setReady(true);
    }

    return () => subscription?.unsubscribe();
  }, []);

  async function handleLogout() {
    await supabaseRef.current?.auth.signOut();
    router.push('/');
    router.refresh();
  }

  return (
    <nav className="border-b border-cream-border px-6 py-4">
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        <Link
          href="/"
          className="font-heading text-red-accent tracking-widest text-xl hover:opacity-80 transition-opacity"
        >
          REVIEW SPY
        </Link>

        <div className="flex items-center gap-5">
          {ready && (
            user ? (
              <>
                <Link
                  href="/dashboard"
                  className="text-cream-muted hover:text-cream text-sm transition-colors"
                >
                  Dashboard
                </Link>
                <button
                  onClick={handleLogout}
                  className="text-cream-muted hover:text-cream text-sm transition-colors"
                >
                  Log out
                </button>
              </>
            ) : (
              <>
                <Link
                  href="/login"
                  className="text-cream-muted hover:text-cream text-sm transition-colors"
                >
                  Log in
                </Link>
                <Link
                  href="/signup"
                  className="bg-red-accent hover:bg-red-hover text-white text-sm font-semibold px-4 py-2 rounded-lg transition-colors"
                >
                  Sign up
                </Link>
              </>
            )
          )}
        </div>
      </div>
    </nav>
  );
}
