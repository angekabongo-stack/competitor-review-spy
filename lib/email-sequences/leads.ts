import { SequenceEmail, wrap, h1, h2, p, cta, BASE_URL } from './shared';

export const LEADS_SEQUENCE: SequenceEmail[] = [
  {
    day: 2,
    skipIfSnapshot: true,
    subject: 'Did you get a chance to see your score?',
    preview: 'Your free preview takes about 10 seconds.',
    html: wrap(`
      ${h1('See your free score')}
      ${p('Hi {{first_name}},')}
      ${p('When you signed up, I sent you a link to your free review preview. In case it got buried, here it is again.')}
      ${p("Paste your Google Business link and you'll see your Review Health Score out of 100, along with your review count, average rating and how many new reviews you get each month. It's free. No card, no signup.")}
      ${p("It's a good starting point, because everything else I'll send you makes more sense once you know your own numbers.")}
      ${cta('See my free score', BASE_URL + '/free-report')}
      ${p('Angel')}
    `, 'Your free preview takes about 10 seconds.'),
  },
  {
    day: 5,
    subject: "Your star rating isn't the whole story",
    preview: 'Three other numbers shape what customers think of you.',
    html: wrap(`
      ${h1("Star rating isn't the whole story")}
      ${p('Hi {{first_name}},')}
      ${p("When someone compares you with another business on Google, they're really looking at four things.")}
      ${h2('Star rating:')}
      ${p('the headline number.')}
      ${h2('Review count:')}
      ${p('a 4.8 from 9 reviews feels less certain than a 4.6 from 150.')}
      ${h2('Monthly pace:')}
      ${p("how many new reviews arrive each month. Recent reviews show you're still good today.")}
      ${h2('5-star share:')}
      ${p('how many of your reviews are five stars. "Good" and "great" often get separated here.')}
      ${p("You can be ahead on one and behind on the other three without knowing it. That's the blind spot I built the report for.")}
      ${p('The full report shows all four for you and up to 3 competitors, side by side, and rolls them into a Review Health Score out of 100.')}
      ${cta('Compare my four numbers', BASE_URL + '/analyze')}
      ${p('Angel')}
    `, 'Three other numbers shape what customers think of you.'),
  },
  {
    day: 9,
    subject: 'Everything in the $9 report, in plain words',
    preview: 'One-time, no subscription. No surprises.',
    html: wrap(`
      ${h1('The $9 report, in plain words')}
      ${p('Hi {{first_name}},')}
      ${p("I'd like you to know exactly what you'd be paying for, so here it is with no spin.")}
      ${p('You enter your Google Business link and up to 3 competitors. You pay $9 once through Stripe. Your report arrives by email within minutes and stays in your dashboard.')}
      ${p('You get:')}
      ${p('A Review Health Score out of 100 for you and each competitor<br>Where you rank on star rating, review volume and 5-star rate<br>A side-by-side table: reviews, average rating, new reviews per month, 5-star share<br>Every low-star review on your profile that still has no reply, with the exact text<br>An action plan of up to four steps, in order of urgency, each with a timeframe')}
      ${p("That's it. No subscription, nothing that renews.")}
      ${cta('Get my report for $9', BASE_URL + '/analyze')}
      ${p('Angel')}
    `, 'One-time, no subscription. No surprises.'),
  },
  {
    day: 14,
    subject: 'How to reply to a 1-star review (copy this)',
    preview: 'Four sentences, no arguing, done in two minutes.',
    html: wrap(`
      ${h1('How to reply to a 1-star review')}
      ${p('Hi {{first_name}},')}
      ${p('A bad review stings. The natural reaction is to fire back or ignore it. Both make it worse.')}
      ${p("Here's a simple reply you can adapt:")}
      ${p('"Thank you for taking the time to share this, Alex. I\'m sorry your visit wasn\'t what you expected. We\'ve talked with the team about [what went wrong]. I\'d really like to make it right, so please call or email me directly at [contact]."')}
      ${p("Four parts: thanks, a real apology, what's changed, and an invitation to talk offline. No excuses, no details argued in public.")}
      ${p("Remember who you're really writing to. It's not just the unhappy customer. It's everyone who reads that review next month.")}
      ${p('If you have low-star reviews you never got around to answering, the full report lists every one of them, with the text, so you can work through them in one sitting.')}
      ${cta('Find my unanswered reviews', BASE_URL + '/analyze')}
      ${p('Angel')}
    `, 'Four sentences, no arguing, done in two minutes.'),
  },
  {
    day: 20,
    subject: 'Why your review count stalls, and the fix',
    preview: "It's usually not your service. It's the ask.",
    html: wrap(`
      ${h1('Why your review count stalls')}
      ${p('Hi {{first_name}},')}
      ${p("If your review count has been stuck for a while, it usually isn't because customers are unhappy. It's because nobody asked them at the right moment.")}
      ${p('Three things that make asking easier:')}
      ${h2('Ask right after a good moment.')}
      ${p('When they say "this was great", that\'s the time.')}
      ${h2('Send a direct link.')}
      ${p('Don\'t make them search for you. A short text with your Google review link works well: "Thanks for coming in today, Priya. If you have a minute, a quick review would really help us: [link]"')}
      ${h2('Put it on paper.')}
      ${p('A QR code on your receipt, invoice or counter card that opens your review form.')}
      ${p("How many should you aim for? A good target is whatever your closest competitor gets each month. The report shows that number for them and for you, so you know if you're keeping pace or falling behind.")}
      ${cta("See my competitor's monthly pace", BASE_URL + '/analyze')}
      ${p('Angel')}
    `, "It's usually not your service. It's the ask."),
  },
  {
    day: 27,
    subject: 'Why I built Competitor Review Spy',
    preview: 'A short, true story, and why it costs $9.',
    html: wrap(`
      ${h1('Why I built this')}
      ${p('Hi {{first_name}},')}
      ${p("I'm Angel, the person behind Competitor Review Spy. I wanted to tell you why it exists.")}
      ${p("Comparing Google reviews by hand is slow, and most owners only ever look at their own star rating. I built a simple tool that pulls the numbers from Google and lines them up side by side, with a short plan of what to do first.")}
      ${p('I priced it at $9, one time, on purpose. I wanted it to be an easy yes for a small business, not another subscription to keep track of.')}
      ${p("If you've been meaning to check where you stand, this is your nudge.")}
      ${cta('Run my report', BASE_URL + '/analyze')}
      ${p('Angel')}
    `, 'A short, true story, and why it costs $9.'),
  },
  {
    day: 34,
    subject: 'Which competitor should you check?',
    preview: 'Hint: probably not the biggest one.',
    html: wrap(`
      ${h1('Which competitor should you check?')}
      ${p('Hi {{first_name}},')}
      ${p('One question I\'d guess stops some people from running a report: "Which competitor do I even pick?"')}
      ${p("Here's a simple way to choose.")}
      ${p('Search Google Maps for what a new customer would type, like "dentist near me" or "plumber in [your city]". Look at the businesses that show up above you. Those are the ones customers are comparing you with, so those are the ones worth checking.')}
      ${p("Skip the giant chain unless you're really up against it. A business your size, two streets over, usually tells you more.")}
      ${p("To grab their link, click on them in Google Maps and copy the address from your browser bar. You can add up to 3 competitors.")}
      ${cta('Pick my competitors', BASE_URL + '/analyze')}
      ${p('Angel')}
    `, 'Hint: probably not the biggest one.'),
  },
  {
    day: 42,
    subject: 'For agencies and owners with more than one location',
    preview: 'A simple way to start a client conversation with real numbers.',
    html: wrap(`
      ${h1('For more than one location')}
      ${p('Hi {{first_name}},')}
      ${p('This one is for you if you look after more than one business, either your own locations or clients.')}
      ${p('When a client asks "why does that place show up above us?", it helps to answer with real numbers instead of a guess. A report gives you their rating, review count, monthly pace and 5-star share next to up to 3 competitors they care about, plus a short action plan you can walk through together.')}
      ${p('A few ways people could use it:')}
      ${p('As part of onboarding a new client, so you both start from the same numbers<br>Before a quarterly check-in, to show what\'s changed<br>For each of your own locations, to see which one needs attention first')}
      ${p('Each report is $9, one time, and they all stay in your dashboard.')}
      ${p("If you're not in this group, feel free to skip this one.")}
      ${cta('Run a client report', BASE_URL + '/analyze')}
      ${p('Angel')}
    `, 'A simple way to start a client conversation with real numbers.'),
  },
  {
    day: 50,
    subject: 'Can I ask you something?',
    preview: 'One word back would really help me.',
    html: wrap(`
      ${h1('Can I ask you something?')}
      ${p('Hi {{first_name}},')}
      ${p("You've been getting my emails for about seven weeks, and you haven't run a report. That's completely fine. I'd just really like to understand why.")}
      ${p('Would you hit reply and tell me which one fits?')}
      ${p('Not the right time<br>Not sure what I\'d get<br>$9 isn\'t worth it to me<br>I already know where I stand<br>Something else')}
      ${p('One word is plenty. I read every reply myself, and your answer shapes what I build and write next.')}
      ${p('Thanks,<br>Angel')}
    `, 'One word back would really help me.'),
  },
  {
    day: 60,
    subject: 'Last email in this series',
    preview: "A quick recap, and then I'll stop.",
    html: wrap(`
      ${h1('Last email in this series')}
      ${p('Hi {{first_name}},')}
      ${p('This is the last email in this series. Thanks for sticking with me.')}
      ${p('If you only keep three things from these emails, make it these:')}
      ${p('1. Know your four numbers: rating, review count, monthly pace and 5-star share.<br>2. Answer every low-star review, calmly and briefly.<br>3. Ask happy customers for a review, with a direct link, right after a good moment.')}
      ${p("You can do all three without spending a cent. If you'd like to see exactly where you stand against the businesses around you, the report is here whenever you need it.")}
      ${cta('Get my $9 report', BASE_URL + '/analyze')}
      ${p('Wishing you a lot of good reviews,<br>Angel')}
    `, "A quick recap, and then I'll stop."),
  },
];
