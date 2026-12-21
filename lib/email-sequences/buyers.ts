import { SequenceEmail, wrap, h1, h2, p, cta, BASE_URL, REPLY_URL } from './shared';

export const BUYER_FOLLOWUP_EMAIL: SequenceEmail = {
  day: 2,
  subject: 'Your first three moves, {{first_name}}',
  preview: 'A simple plan for this week, based on your report.',
  html: wrap(`
    ${h1('Your first three moves')}
    ${p('Hi {{first_name}},')}
    ${p("It's been a couple of days since your report for {{business_name}}. Reports are only useful if they turn into action, so here's a simple plan for this week.")}
    ${h2('1. Answer any low-star reviews without a reply.')}
    ${p('Your report listed them with the text. Two calm sentences each is enough: thank them, say sorry, invite them to reach you directly.')}
    ${h2('2. Ask five happy customers for a review.')}
    ${p('Text them a direct link to your Google review form the same day you serve them. One line: "Thanks for coming in today. If you have a minute, a quick Google review would really help us."')}
    ${h2('3. Make asking easy.')}
    ${p('Put a QR code or short link to your review form on your receipts, invoices or email signature.')}
    ${p("That's it. Small, steady steps are easier to keep up than a big push once a year.")}
    ${p('Your report is saved in your dashboard if you want to look at it again.')}
    ${cta('Open my report', BASE_URL + '/login')}
    ${p("If anything in your report didn't make sense, just reply. I'm happy to help.")}
    ${p('Angel')}
  `, 'A simple plan for this week, based on your report.'),
};

export const BUYERS_SEQUENCE: SequenceEmail[] = [
  BUYER_FOLLOWUP_EMAIL,
  {
    day: 4,
    subject: 'Did you get to the reviews in your report?',
    preview: 'A quick way to clear them this week.',
    html: wrap(`
      ${h1('The reviews in your report')}
      ${p('Hi {{first_name}},')}
      ${p("Your report for {{business_name}} flagged {{unanswered_negative_count}} low-star review(s) with no reply yet. That's step 1 in your action plan, and it's the quickest one to tick off.")}
      ${p("If you haven't answered them yet, here's an easy way through:")}
      ${p('1. Open your report and copy the first review.<br>2. Write two or three calm sentences: thank them, apologize for their experience, invite them to contact you directly.<br>3. Post it on Google. Then do the next one.')}
      ${p('If your report did not find any low-star reviews without a reply, keep it that way by answering new ones within a day or two.')}
      ${cta('Open my report', BASE_URL + '/login')}
      ${p('Angel')}
    `, 'A quick way to clear them this week.'),
  },
  {
    day: 8,
    subject: "The gap that's easiest to close",
    preview: "Hint: it's not your star rating.",
    html: wrap(`
      ${h1("The gap that's easiest to close")}
      ${p('Hi {{first_name}},')}
      ${p("Your star rating moves slowly. Your monthly pace doesn't have to.")}
      ${p('In your report, look at the "/mo" column: how many new reviews you and {{competitor_name}} each get per month. That\'s usually the gap you can close fastest, because it only takes asking.')}
      ${p('A simple routine for the next 30 days:')}
      ${p('<strong>Every day:</strong> ask each happy customer, in person or by text, with a direct link.<br><strong>Every receipt or invoice:</strong> add a QR code or short link to your Google review form.<br><strong>Every Friday:</strong> count your new reviews for the week.')}
      ${p("Aim to match {{competitor_name}}'s monthly number. If you get there, the other numbers tend to follow.")}
      ${cta('Check my monthly pace', BASE_URL + '/login')}
      ${p('Angel')}
    `, "Hint: it's not your star rating."),
  },
  {
    day: 12,
    requiresReviewReplyOptIn: true,
    subject: 'The other tool I built, and why',
    preview: 'For the "reply to every review" part of your plan.',
    html: wrap(`
      ${h1('The other tool I built')}
      ${p('Hi {{first_name}},')}
      ${p("Every report I send ends with the same long-term step: reply to new reviews while they're fresh. It's simple advice. It's also the one that's hardest to keep up when you're busy.")}
      ${p("That's why I built ReviewReply AI.")}
      ${p("Here's how it works. You connect your Google Business Profile once. When a new review comes in, I email you four ready-to-post replies: professional, friendly, apologetic and empathetic. Tap the one you like, confirm, and it posts to Google. No logging in, no copy and paste.")}
      ${p("Nothing goes up unless you approve it. Or, once you trust the replies, you can switch a location to autopilot and it replies for you in the tone you choose.")}
      ${p("Every plan starts with a 7-day free trial with the full product: unlimited replies and unlimited locations. Cancel before day 7 and you won't be charged. If you started a trial, it ends on {{trial_end_date}}.")}
      ${cta('Start my 7-day free trial', REPLY_URL)}
      ${p('If you have questions first, just reply. It comes to me.')}
      ${p('Angel')}
    `, 'For the "reply to every review" part of your plan.'),
  },
  {
    day: 18,
    requiresReviewReplyOptIn: true,
    subject: 'Answering bad reviews without the stress',
    preview: 'You approve every reply before it posts.',
    html: wrap(`
      ${h1('Answering bad reviews')}
      ${p('Hi {{first_name}},')}
      ${p('A common worry about AI replies is simple: "What if it posts something I wouldn\'t say?"')}
      ${p("Fair question, especially for a bad review. So here's how ReviewReply AI handles it.")}
      ${p('When a tough review comes in, you get an apologetic option and an empathetic option alongside the professional and friendly ones. You read them, pick the one that fits, and nothing posts until you confirm.')}
      ${p('If you want to add a detail only you would know, paste the review into the Generate tab in your dashboard, copy a draft, adjust it, and post it yourself.')}
      ${p("You can keep approve-first on for one location and use autopilot for another. You're in control either way.")}
      ${cta('Try it free for 7 days', REPLY_URL)}
      ${p('Angel')}
    `, 'You approve every reply before it posts.'),
  },
  {
    day: 30,
    subject: 'Has anything moved since your report?',
    preview: 'A month is long enough to see a change in your monthly pace.',
    html: wrap(`
      ${h1('Has anything moved?')}
      ${p('Hi {{first_name}},')}
      ${p("It's been about a month since your report for {{business_name}} on {{report_date}}. Back then your score was {{score}}/100.")}
      ${p("If you've been answering reviews and asking for new ones, a month is usually enough to see your monthly pace move. And if things have been too busy, a fresh report shows you whether {{competitor_name}} has pulled further ahead.")}
      ${p("Either way, a new report is the quickest way to know. It's the same $9, and you can compare it with your first one in your dashboard.")}
      ${cta('Run a fresh report', BASE_URL + '/analyze')}
      ${p('Angel')}
    `, 'A month is long enough to see a change in your monthly pace.'),
  },
  {
    day: 40,
    requiresReviewReplyOptIn: true,
    subject: 'If you look after more than one location',
    preview: "One place for every location's reviews.",
    html: wrap(`
      ${h1('More than one location')}
      ${p('Hi {{first_name}},')}
      ${p("This one's for you if you run more than one location, or manage reviews for clients.")}
      ${p('Two things that might help.')}
      ${p('<strong>Competitor Review Spy</strong> can run a report for each location or client, so you can see which one needs attention first. Each report is $9, one time, and they all live in your dashboard.')}
      ${p('<strong>ReviewReply AI</strong> covers unlimited Google Business locations on one plan. You can set each location to approve-first or autopilot, so the busy ones run on their own and the sensitive ones wait for your OK.')}
      ${p("If that's not you, feel free to skip this one.")}
      ${cta('Try ReviewReply AI free for 7 days', REPLY_URL)}
      ${p('Angel')}
    `, "One place for every location's reviews."),
  },
  {
    day: 50,
    subject: 'Was your report useful?',
    preview: 'Your honest answer helps me make it better.',
    html: wrap(`
      ${h1('Was your report useful?')}
      ${p('Hi {{first_name}},')}
      ${p('A quick, honest question: was your Competitor Review Spy report useful?')}
      ${p("Just hit reply with a number from 1 to 5, and if you have a second, one thing you'd change. Maybe something was confusing, missing, or not worth the $9. I'd really like to know.")}
      ${p('I read every reply myself.')}
      ${p('Thanks,<br>Angel')}
    `, 'Your honest answer helps me make it better.'),
  },
  {
    day: 60,
    subject: 'One last note from me',
    preview: 'A quick recap, and the easiest way to check your progress.',
    html: wrap(`
      ${h1('One last note from me')}
      ${p('Hi {{first_name}},')}
      ${p("It's been two months since your report for {{business_name}}. This is my last email in this series.")}
      ${p("If you've been answering reviews and asking for new ones, a fresh report will show you how far you've come since {{report_date}}. If things got busy, that's normal too. A new report gives you a clean starting point.")}
      ${p('Whatever you decide, thanks for trusting me with your $9. It genuinely means a lot.')}
      ${cta('See where I stand now', BASE_URL + '/analyze')}
      ${p('Angel')}
    `, 'A quick recap, and the easiest way to check your progress.'),
  },
];
