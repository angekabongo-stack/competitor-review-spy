# Competitor Review Spy: Supabase Auth email templates

Paste these into the Supabase Auth email templates. Sender name stays **Competitor Review Spy**. These are account emails, not marketing. Set Reply-To to `REPLY_TO_EMAIL` in the Supabase SMTP settings when that inbox is ready.

## Signup confirmation

Subject: Confirm your email for Competitor Review Spy

```
Hi there,

Thanks for creating your Competitor Review Spy account. Please confirm this is your email so we can keep your reports safe and let you log in.

Confirm my email: {{ .ConfirmationURL }}

If you didn't create an account, you can ignore this email and nothing will happen.

Angel
Competitor Review Spy
```

## Password reset

Subject: Reset your Competitor Review Spy password

```
Hi there,

Someone asked to reset the password for your Competitor Review Spy account. If that was you, choose a new password here:

Choose a new password: {{ .ConfirmationURL }}

If you didn't ask for this, you can ignore this email. Your password won't change.

Competitor Review Spy
```

## Magic link

Subject: Your login link for Competitor Review Spy

```
Hi there,

Here's your login link for Competitor Review Spy. It works once.

Log me in: {{ .ConfirmationURL }}

If you didn't ask for this, you can ignore this email.

Competitor Review Spy
```

## Email change

Subject: Confirm your new email for Competitor Review Spy

```
Hi there,

You asked to change the email on your Competitor Review Spy account from {{ .Email }} to {{ .NewEmail }}. Confirm the change here:

Confirm new email: {{ .ConfirmationURL }}

If you didn't ask for this, please reply to this email right away so I can look into it.

Competitor Review Spy
```

## Invite

Subject: You're invited to Competitor Review Spy

```
Hi there,

You've been invited to an account on Competitor Review Spy ({{ .SiteURL }}). Accept the invite to set up your login.

Accept invite: {{ .ConfirmationURL }}

If you weren't expecting this, you can ignore it.

Competitor Review Spy
```
