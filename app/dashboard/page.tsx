import { redirect } from 'next/navigation';
import Link from 'next/link';
import { createSupabaseServerClient } from '@/lib/supabase-server';
import { getServiceSupabase } from '@/lib/supabase';

export default async function DashboardPage() {
  const supabase = createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect('/login');

  const name: string = user.user_metadata?.name || user.email?.split('@')[0] || 'there';

  // Prefer user_id. If that column is not on the table yet, match the account email.
  const columns = 'id, created_at, industry, status, business_data, business_url, stripe_session_id';
  const db = getServiceSupabase();
  let { data: analyses, error: listError } = await db
    .from('analyses')
    .select(columns)
    .eq('user_id', user.id)
    .neq('status', 'pending_payment')
    .order('created_at', { ascending: false });

  if (listError && user.email) {
    console.warn('dashboard user_id query failed, falling back to email:', listError.message);
    const fallback = await db
      .from('analyses')
      .select(columns)
      .eq('email', user.email)
      .neq('status', 'pending_payment')
      .order('created_at', { ascending: false });
    analyses = fallback.data;
  }

  const reportsUsed = analyses?.length ?? 0;
  const plan = 'Starter';

  return (
    <main className="min-h-screen bg-bg">
      <div className="max-w-5xl mx-auto px-6 py-12 space-y-10">

        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
          <div>
            <p className="text-cream-muted text-sm mb-1">Welcome back</p>
            <h1 className="font-heading text-5xl text-cream tracking-wide">{name}</h1>
          </div>
          <Link
            href="/analyze"
            className="inline-flex items-center gap-2 bg-red-accent hover:bg-red-hover text-white font-heading text-xl tracking-widest px-6 py-3 rounded-lg transition-all duration-150 hover:shadow-[0_0_30px_rgba(255,50,50,0.35)]"
          >
            + New Report
            <span className="bg-white/20 rounded px-2 py-0.5 text-sm font-body font-bold">$9</span>
          </Link>
        </div>

        {/* Stats row */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bg-cream-faint border border-cream-border rounded-xl p-5">
            <p className="text-cream-muted text-xs uppercase tracking-widest mb-1">Reports run</p>
            <p className="font-heading text-4xl text-cream">{reportsUsed}</p>
          </div>

          <div className="bg-cream-faint border border-cream-border rounded-xl p-5">
            <p className="text-cream-muted text-xs uppercase tracking-widest mb-1">Plan</p>
            <div className="flex items-center gap-2 mt-1">
              <span className="bg-red-accent/20 text-red-accent text-xs font-semibold px-2.5 py-1 rounded-full uppercase tracking-wider">
                {plan}
              </span>
            </div>
          </div>

          <div className="bg-cream-faint border border-cream-border rounded-xl p-5">
            <p className="text-cream-muted text-xs uppercase tracking-widest mb-1">Account</p>
            <p className="text-cream text-sm truncate">{user.email}</p>
            <p className="text-cream-muted text-xs mt-0.5">
              Joined {new Date(user.created_at).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })}
            </p>
          </div>
        </div>

        {/* Generate a Reply CTA */}
        <div className="border border-red-accent/40 bg-red-accent/5 rounded-2xl p-6 md:p-8 flex flex-col sm:flex-row sm:items-center gap-6">
          <div className="flex-1">
            <p className="text-red-accent text-xs font-semibold uppercase tracking-widest mb-2">
              Close the gap automatically
            </p>
            <h2 className="font-heading text-3xl text-cream tracking-wide mb-2">
              Generate a review reply
            </h2>
            <p className="text-cream-muted text-sm leading-relaxed">
              ReviewReplyAI writes personalised, on-brand replies to every Google review - so
              you always respond within minutes, not days.
            </p>
          </div>
          <a
            href="https://reviewreplyai.ca"
            target="_blank"
            rel="noopener noreferrer"
            className="shrink-0 inline-flex items-center gap-2 bg-red-accent hover:bg-red-hover text-white font-heading text-xl tracking-widest px-6 py-4 rounded-lg transition-all duration-150 hover:shadow-[0_0_30px_rgba(255,50,50,0.4)]"
          >
            Generate a Reply →
          </a>
        </div>

        {/* Reports list */}
        <section>
          <h2 className="font-heading text-3xl text-cream tracking-wide mb-5">Your Reports</h2>

          {!analyses || analyses.length === 0 ? (
            <div className="border border-cream-border rounded-xl p-10 text-center">
              <p className="text-cream-muted mb-4">No reports yet.</p>
              <Link
                href="/analyze"
                className="inline-flex items-center gap-2 bg-red-accent hover:bg-red-hover text-white font-heading text-xl tracking-widest px-6 py-3 rounded-lg transition-colors"
              >
                Run your first report →
              </Link>
            </div>
          ) : (
            <div className="space-y-3">
              {analyses.map((record) => {
                const businessName =
                  (record.business_data as { name?: string } | null)?.name ?? record.business_url;
                const date = new Date(record.created_at).toLocaleDateString('en-US', {
                  month: 'short',
                  day: 'numeric',
                  year: 'numeric',
                });

                return (
                  <div
                    key={record.id}
                    className="bg-cream-faint border border-cream-border rounded-xl px-5 py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3"
                  >
                    <div>
                      <p className="text-cream font-semibold text-sm">{businessName}</p>
                      <p className="text-cream-muted text-xs mt-0.5">
                        {record.industry} · {date}
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      <StatusBadge status={record.status} />
                      {record.stripe_session_id ? (
                        <Link
                          href={`/results?session_id=${encodeURIComponent(record.stripe_session_id)}`}
                          className="text-sm font-semibold text-red-accent hover:text-cream transition-colors"
                        >
                          View report
                        </Link>
                      ) : null}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>

      <footer className="border-t border-cream-border px-6 py-8 text-center">
        <p className="text-cream-muted text-xs">
          © {new Date().getFullYear()} Competitor Review Spy ·{' '}
          <a href="mailto:support@competitor-review-spy.com" className="hover:text-red-accent transition-colors">
            support@competitor-review-spy.com
          </a>
        </p>
      </footer>
    </main>
  );
}

function StatusBadge({ status }: { status: string }) {
  const map: Record<string, { label: string; className: string }> = {
    paid: { label: 'Processing', className: 'bg-yellow-400/15 text-yellow-400' },
    data_fetched: { label: 'Ready', className: 'bg-green-positive/15 text-green-positive' },
    email_sent: { label: 'Delivered', className: 'bg-green-positive/15 text-green-positive' },
  };
  const badge = map[status] ?? { label: status, className: 'bg-cream-faint text-cream-muted' };
  return (
    <span className={`text-xs font-semibold px-2.5 py-1 rounded-full uppercase tracking-wider ${badge.className}`}>
      {badge.label}
    </span>
  );
}
