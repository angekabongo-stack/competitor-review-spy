import { wrap, h1, h2, p, cta, BASE_URL } from './shared';

export interface PoolEmail {
  subject: string;
  html: string;
  preview: string;
}

export const FACEBOOK_WELCOME: PoolEmail = {
  subject: 'Your breakdown: what the top local businesses do differently',
  preview: 'The 3 moves that close a review gap, as promised.',
  html: wrap(`
    ${h1('Your breakdown')}
    ${p('Hi {{first_name}},')}
    ${p("Thanks for asking for the breakdown. I'm Angel, and I built Competitor Review Spy because it's surprisingly hard to see how your Google reviews compare with the business that shows up above you. Most of us just have a feeling.")}
    ${p("Here's what tends to set the business at the top apart. None of it is a secret. The hard part is doing all three, every month.")}
    ${h2('1. They get reviews steadily.')}
    ${p('Not 30 in one month and then nothing for a year. A few every month, so their newest review is always recent.')}
    ${h2('2. They reply, especially to the tough ones.')}
    ${p("A calm reply under a 1-star review tells the next reader there's a real person who cares.")}
    ${h2('3. They ask at the right moment.')}
    ${p('Right after a good experience, with a direct link, in one short sentence. Something like: "Thanks so much for coming in today. If you have a minute, a quick Google review really helps a small business like mine. Here\'s the link."')}
    ${p('The step most people skip is knowing where they stand first: their star rating, how many reviews they have, and how many new ones come in each month.')}
    ${p('You can check your own numbers right now, for free. No card, no signup. It takes about 10 seconds.')}
    ${cta('Check my numbers free', BASE_URL + '/free-report')}
    ${p("Over the next two weeks I'll send you a few short, practical emails. If you'd rather talk something through, just hit reply. It comes straight to me.")}
    ${p('Angel<br>Founder, Competitor Review Spy')}
  `, 'The 3 moves that close a review gap, as promised.'),
};

export const FACEBOOK_POOL: PoolEmail[] = [
  FACEBOOK_WELCOME,
  {
    subject: 'The 4 numbers that decide who looks better on Google',
    preview: 'Your star rating is only one of them.',
    html: wrap(`
      ${h1('The 4 numbers')}
      ${p('Hi {{first_name}},')}
      ${p("When someone searches for a business like yours, they usually look at two or three options side by side. In a few seconds they've judged all of you on four things, whether they know it or not.")}
      ${h2('Star rating.')}
      ${p('The obvious one. A 4.7 next to a 4.2 is hard to ignore.')}
      ${h2('Review count.')}
      ${p('More reviews make a rating feel more believable. A 4.9 from 8 people reads differently than a 4.6 from 200.')}
      ${h2('Monthly pace.')}
      ${p("How many new reviews come in each month. Recent reviews tell people you're busy and still good today, not just three years ago.")}
      ${h2('5-star share.')}
      ${p('The percentage of your reviews that are five stars. It\'s often where a "pretty good" business quietly loses to a "great" one.')}
      ${p("Most owners know their own star rating. The other three are easy to lose track of, and it's even harder to know them for the competitor down the street.")}
      ${p("That's what the full report does. It puts these four numbers for you and up to 3 competitors side by side, and rolls them into one Review Health Score out of 100 so you can see the gap at a glance.")}
      ${cta('Compare my numbers for $9', BASE_URL + '/analyze')}
      ${p('Angel')}
    `, 'Your star rating is only one of them.'),
  },
  {
    subject: 'What you actually get for $9',
    preview: 'One-time, no subscription. Here\'s the whole list.',
    html: wrap(`
      ${h1('What you get for $9')}
      ${p('Hi {{first_name}},')}
      ${p("I'd rather be plain about this than clever, so here's exactly what the Competitor Review Spy report is.")}
      ${p('You paste in your Google Business link and up to 3 competitors. You pay $9 once. Your report shows up by email within minutes and stays in your dashboard.')}
      ${p('Inside, you get:')}
      ${p('A Review Health Score out of 100 for you and each competitor<br>Rank badges showing where you place on star rating, review volume and 5-star rate<br>A side-by-side table: reviews, average rating, new reviews per month, and 5-star share<br>Every low-star review on your profile that has no reply yet, with the exact text, so you can deal with it today<br>A priority action plan of up to four steps, ranked by urgency, each with a timeframe')}
      ${p("It's built from live Google data. No subscription, no recurring charge. Payment goes through Stripe.")}
      ${p("If now isn't the right time, that's completely fine. The next couple of emails are just useful tips either way.")}
      ${cta('Get my $9 report', BASE_URL + '/analyze')}
      ${p('Angel')}
    `, "One-time, no subscription. Here's the whole list."),
  },
  {
    subject: 'The reviews you forgot to answer',
    preview: 'How to reply to a bad review in four short sentences.',
    html: wrap(`
      ${h1('The reviews you forgot to answer')}
      ${p('Hi {{first_name}},')}
      ${p("Here's one thing you can fix this week, whether you ever buy anything from me or not.")}
      ${p("Go to your Google profile and look for low-star reviews with no reply under them. It's easy to have one or two you meant to answer and never got to.")}
      ${p("A good reply to a bad review is shorter than you'd think. Four sentences:")}
      ${p('1. Thank them for taking the time to share it.<br>2. Say sorry the visit didn\'t go the way they hoped, without arguing details in public.<br>3. Say what you\'re doing about it, if anything has changed.<br>4. Invite them to contact you directly.')}
      ${p('For example: "Thanks for letting us know, Sam. I\'m sorry your order took so long on Saturday. We\'ve added another person to the weekend shift since then. If you\'re open to it, please call me at the shop and I\'ll make it right."')}
      ${p("That reply isn't really for Sam. It's for every person who reads that review after him.")}
      ${p("If you'd like a list of every unanswered low-star review on your profile, with the text of each one, the $9 report pulls them out for you, right next to how you compare with up to 3 competitors.")}
      ${cta('Find my unanswered reviews', BASE_URL + '/analyze')}
      ${p('Angel')}
    `, 'How to reply to a bad review in four short sentences.'),
  },
  {
    subject: 'How to ask for reviews without feeling awkward',
    preview: 'Three short scripts you can copy today.',
    html: wrap(`
      ${h1('How to ask for reviews')}
      ${p('Hi {{first_name}},')}
      ${p("A lot of good businesses get fewer reviews than they deserve for one simple reason: asking feels awkward, so they don't ask.")}
      ${p("Here are three ways to ask that don't feel like begging.")}
      ${h2('In person, at the counter or the door:')}
      ${p('"I\'m really glad you enjoyed it. If you have a minute later, a Google review would mean a lot to us."')}
      ${h2('By text, the same day:')}
      ${p('"Hi Jordan, thanks for choosing us today. If you have a second, here\'s a direct link to leave a quick Google review: [link]"')}
      ${h2('On paper:')}
      ${p('A small card or a QR code on your receipt or invoice that goes straight to your Google review form.')}
      ${p("Three things make the biggest difference: ask right after a good experience, send a direct link so they don't have to search, and keep it to one sentence.")}
      ${p('How many to aim for? Look at how many new reviews your closest competitor gets each month and try to match it. The $9 report shows you that number for you and for up to 3 competitors, side by side.')}
      ${cta("See my competitor's monthly pace", BASE_URL + '/analyze')}
      ${p('Angel')}
    `, 'Three short scripts you can copy today.'),
  },
  {
    subject: 'What a report looks like (sample numbers)',
    preview: "Made-up numbers, real layout. Here's how I'd read it.",
    html: wrap(`
      ${h1('What a report looks like')}
      ${p('Hi {{first_name}},')}
      ${p("If you've wondered what the report actually looks like, here's the sample from the website. The businesses and numbers are made up, but the layout is exactly what you'd get.")}
      ${p('Your business: 48 reviews, 4.2 rating, 2 new per month, 58% 5-star share<br>Main competitor: 214 reviews, 4.7 rating, 11 new per month, 76% 5-star share<br>Local rival: 97 reviews, 4.5 rating, 5 new per month, 70% 5-star share')}
      ${p("Here's how I'd read it if this were your business.")}
      ${p("The rating gap (4.2 vs 4.7) is real, but it's not the first thing I'd fix. The bigger story is the pace: 2 new reviews a month against 11. At that rate the gap gets wider every month, and fresh reviews are what most people read first.")}
      ${p("So the plan would be: answer any low-star reviews still sitting there, then start asking every happy customer, every week. That's usually what the report's action plan puts at the top, too.")}
      ${p("Your numbers will tell their own story. Maybe you're ahead and just need to protect it. Either way, it's better to know.")}
      ${cta('Run my report for $9', BASE_URL + '/analyze')}
      ${p('Angel')}
    `, "Made-up numbers, real layout. Here's how I'd read it."),
  },
  {
    subject: 'My last email in this series',
    preview: 'Plus one quick question, if you have 10 seconds.',
    html: wrap(`
      ${h1('Last email in this series')}
      ${p('Hi {{first_name}},')}
      ${p("This is the last email in this series, so I'll keep it short.")}
      ${p("Over the past two weeks I've shared the four numbers that matter, how to answer a tough review, and how to ask for more reviews without feeling awkward. If you've used even one of those, that's a win.")}
      ${p("If you haven't run your report, I'd honestly like to know why. Was it the price, the timing, not sure what you'd get, or something else? Just hit reply and tell me in a word or two. I read every reply myself, and it helps me make this better.")}
      ${p("And if you'd like to see where you stand, the report is here whenever you're ready.")}
      ${cta('Get my $9 report', BASE_URL + '/analyze')}
      ${p('Thanks for reading,<br>Angel')}
    `, 'Plus one quick question, if you have 10 seconds.'),
  },
];

export function getPoolEmail(stepIndex: number): PoolEmail | null {
  if (!Number.isInteger(stepIndex) || stepIndex < 0 || stepIndex >= FACEBOOK_POOL.length) {
    return null;
  }
  return FACEBOOK_POOL[stepIndex];
}
