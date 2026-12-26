# Competitor Review Spy: Supabase Auth email templates

Paste these into the Supabase Auth email templates. Sender name stays **Competitor Review Spy**. These are account emails, not marketing. Set Reply-To to `REPLY_TO_EMAIL` in the Supabase SMTP settings when that inbox is ready.

Use `{{ .TokenHash }}` links to `/auth/confirm`. Do not use `{{ .ConfirmationURL }}` for these messages. ConfirmationURL is consumed on GET, and email security scanners often open links before the person does.

Keep every Auth email on a white background.

## Signup confirmation

Subject: Confirm your email for Competitor Review Spy

```
Hi there,

Thanks for creating your Competitor Review Spy account. Please confirm this is your email so we can keep your reports safe and let you log in.

Confirm my email: {{ .SiteURL }}/auth/confirm?token_hash={{ .TokenHash }}&type=signup

If you didn't create an account, you can ignore this email and nothing will happen.

Angel
Competitor Review Spy
```

## Password reset

Subject: Reset your Competitor Review Spy password

```
Hi there,

Someone asked to reset the password for your Competitor Review Spy account. If that was you, choose a new password here:

Choose a new password: {{ .SiteURL }}/auth/confirm?token_hash={{ .TokenHash }}&type=recovery&next=/reset-password

If you didn't ask for this, you can ignore this email. Your password won't change.

Competitor Review Spy
```

## Magic link

Subject: Your login link for Competitor Review Spy

```
Hi there,

Here's your login link for Competitor Review Spy. It works once.

Log me in: {{ .SiteURL }}/auth/confirm?token_hash={{ .TokenHash }}&type=magiclink

If you didn't ask for this, you can ignore this email.

Competitor Review Spy
```

## Email change

Subject: Confirm your new email for Competitor Review Spy

```
Hi there,

You asked to change the email on your Competitor Review Spy account from {{ .Email }} to {{ .NewEmail }}. Confirm the change here:

Confirm new email: {{ .SiteURL }}/auth/confirm?token_hash={{ .TokenHash }}&type=email_change

If you didn't ask for this, please reply to this email right away so I can look into it.

Competitor Review Spy
```

## Invite

Subject: You're invited to Competitor Review Spy

```
Hi there,

You've been invited to an account on Competitor Review Spy ({{ .SiteURL }}). Accept the invite to set up your login.

Accept invite: {{ .SiteURL }}/auth/confirm?token_hash={{ .TokenHash }}&type=invite

If you weren't expecting this, you can ignore it.

Competitor Review Spy
```
