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

  // Match signed-in purchases by user_id, and also match logged-out purchases by email.
  const columns = 'id, created_at, industry, status, business_data, business_url, stripe_session_id';
  const db = getServiceSupabase();
  const { data: byUserId, error: listError } = await db
    .from('analyses')
    .select(columns)
    .eq('user_id', user.id)
    .neq('status', 'pending_payment')
    .order('created_at', { ascending: false });

  if (listError) {
    console.warn('dashboard user_id query failed:', listError.message);
  }

  const analyses = [...(byUserId ?? [])];

  // Logged-out checkouts store email with a null user_id. Also look those up
  // when the user_id query errors or returns no rows, and merge any extras.
  if (user.email) {
    const byEmail = await db
      .from('analyses')
      .select(columns)
      .eq('email', user.email.trim().toLowerCase())
      .neq('status', 'pending_payment')
      .order('created_at', { ascending: false });
    if (byEmail.error) {
      console.warn('dashboard email query failed:', byEmail.error.message);
    } else {
      const seen = new Set(analyses.map((row) => row.id));
      for (const row of byEmail.data ?? []) {
        if (!seen.has(row.id)) {
          analyses.push(row);
          seen.add(row.id);
        }
      }
      analyses.sort(
        (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime(),
      );
    }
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
              ReviewReply AI drafts replies to Google reviews. You can try it on reviewreplyai.ca
              if you want help answering the reviews in your report.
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
