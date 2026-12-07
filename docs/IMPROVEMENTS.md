# Improvement backlog

Audit of Competitor Review Spy on 6 December 2026. Effort is the size of the change, not a calendar estimate.

Items marked done in this pull request are listed under [Quick wins already in this branch](#quick-wins-already-in-this-branch).

## High

1. **Row Level Security is incomplete.** `analyses` has a select policy for the signed-in user. `facebook_leads`, `facebook_scheduled_emails`, `email_sequences`, `newsletter_subscribers`, and `blog_posts` are written with the service-role key, which bypasses RLS. If those tables are reachable with the anon key and RLS is off, anyone can read emails. Apply policies in the Supabase SQL editor. Effort: small SQL, must be applied by hand.

2. **Paid Google and OpenAI calls are only lightly limited.** This branch adds a per-instance limiter. A determined caller can still spread requests across isolates. Put a shared limiter (Upstash or Vercel Firewall) in front of `/api/free-snapshot`, `/api/chat`, `/api/create-checkout`, and the lead routes. Effort: medium.

3. **Production environment variables are not copied to Preview.** Every variable on the Vercel project targets production only. A preview deployment will build, then fail at runtime for checkout, auth, and email. `.env.example` now lists the Preview names. Copy test-mode values in the Vercel dashboard. A preview that still has a live Stripe secret key is refused before checkout. Effort: small, in the Vercel dashboard.

4. **Results are authorized by the Stripe session id alone.** Anyone with `session_id` can open the report and see the buyer email. Session ids are unguessable, but they also land in email and browser history. Tie the page to the signed-in user, or to a signed token that is not the raw Stripe id. Effort: medium.

## Medium

1. **Dashboard reports that never received a Stripe session id cannot be reopened.** The list now links when `stripe_session_id` is stored. Older rows, or rows where the webhook stored the id under a different column state, still have no link. Add a signed `/reports/[id]` route. Effort: medium.

2. **Signup does not start checkout until the email is confirmed.** When Supabase returns a session (confirmation off), checkout still runs and stores `user_id` from the cookie. When confirmation is on, signup stops at "check your email" and the callback signs the user in before they reach the dashboard. They run the report after that, while signed in. Effort: done in code. The dashboard toggle is still Angel's.

3. **Service-role client is the only database path.** API routes never use the user JWT, so a bug in a route is a full-database bug. Move read paths (dashboard, results) to the user-scoped server client and keep the service role for webhooks and cron. Effort: medium.

4. **Email HTML is large and duplicated.** Report, drip, and lead emails are inline strings. A shared template with escaped fields would make the next copy change safer. This branch escapes the fields that come from Google or the buyer. Effort: medium.

5. **Cron jobs have no idempotency beyond the status column.** A retry can double-send if the status update fails after Resend or Brevo accepts the message. Store a provider message id before marking sent. Effort: medium.

6. **`outputDirectory` was set to `.next`.** Removed in this branch. Next.js on Vercel must not set that field. The framework builder publishes its own output. Effort: done.

7. **Open Graph image crashed in production.** Satori rejected `width: 'fit-content'` on `/opengraph-image` (56 errors on the live deployment between September and December 2026). The explicit edge runtime was also removed. The default Node.js runtime can render `ImageResponse`. Effort: done.

## Low

1. **`NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY`, `SUPABASE_ANON_KEY`, and `BREVO_BUYERS_LIST_ID` are set in Vercel and unread.** Remove them, or wire them up, so the dashboard matches the code. Effort: small.

2. **Checkout still uses inline `price_data` at $9.** A Stripe Price id would let Angel change the amount without a deploy. Effort: small, needs a pricing decision.

3. **Facebook Pixel id is hardcoded** in `app/layout.tsx`. Move it to an env name if the pixel should differ by environment. Effort: small.

4. **Admin blog editor has no CSRF story beyond a shared password header.** A real admin session would be safer than `ADMIN_PASSWORD`. Effort: medium.

5. **Mobile nav is a single row.** It fits today (logo, log in, sign up). A longer nav will overflow. Effort: small when more links are added.

6. **Several pages still use an em dash in older marketing copy.** New copy in this branch does not. A copy pass can replace the rest. Effort: small.

## Quick wins already in this branch

- Production build no longer constructs Stripe, Supabase, or Resend clients at import time, so `npm run build` succeeds without secrets.
- Removed `outputDirectory` from `vercel.json`.
- Fixed the Open Graph image `fit-content` crash.
- Rate limits on checkout, free snapshot (Google Places), chat, newsletter, and lead capture.
- Cron and admin routes fail closed when their secrets are unset, and compare secrets in constant time.
- Checkout ignores a client-supplied `user_id` and reads the signed-in user from the session cookie.
- Stripe return URLs only use an allowlisted host.
- Google and buyer text is escaped before it is placed in email HTML.
- Chat rejects roles other than user and assistant, and caps message length.
- Lead and admin routes no longer return raw database error text.
- Dashboard "new report" goes to `/analyze`, and saved reports link to the results page when a Stripe session id exists.
- `.env.example` lists every name the app reads, with empty values.
- Health score no longer uses owner reply rate. Old weights were 40% reply rate, 30% star rating, 20% 5-star rate, 10% review volume. The 40% is split in proportion to the other three: star rating 50% (1/2), 5-star rate 33.3% (1/3), review volume 16.7% (1/6). The score is still 0 to 100.
- Signup can require email confirmation. The callback route is `/auth/callback`. Checkout still runs immediately when Supabase returns a session.
- Preview checkouts refuse a Stripe secret key that starts with `sk_live_`.

## Needs Angel's decision

- Run the SQL in `supabase-migration.sql`, `facebook-leads-migration.sql`, and `facebook-schedule-migration.sql` if those tables and policies are not already applied. This branch does not touch the live database.
- Turn on RLS for `facebook_leads`, `facebook_scheduled_emails`, `email_sequences`, `newsletter_subscribers`, and `blog_posts`, with no anon policies (service role only) unless a specific read is required.
- In the Supabase dashboard, turn Confirm email on, set Site URL to `https://competitor-review-spy.com`, and allow the callback URLs listed in the pull request (apex, www, and `*.vercel.app` previews).
- Copy the Preview environment variable names from `.env.example`, using Stripe test keys. A separate Supabase project is recommended for Preview. Do not put live secret values in git.
- Confirm the $9 price and whether it should become a Stripe Price id. Checkout still uses inline `price_data`, so there is no price id env var today.
