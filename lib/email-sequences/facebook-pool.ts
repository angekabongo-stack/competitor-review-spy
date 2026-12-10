import { wrap, h1, h2, p, stat, cta, twoCol, BASE_URL, REPLY_URL } from './shared';

export interface PoolEmail {
  subject: string;
  html: string;
}

// Order: story, nurture, sales - repeating. 9 total.
// Rotation index: 0=story1, 1=nurture1, 2=sales1, 3=story2, 4=nurture2, 5=sales2, 6=story3, 7=nurture3, 8=sales3

const STORY: PoolEmail[] = [
  {
    subject: "An example: ads down, replies up",
    html: wrap(`
      ${h1("An illustrative example, not a customer.")}
      ${p("Picture a clothing shop spending about $800 a month on ads while a nearby shop keeps winning the same customers.")}
      ${p("In this sketch, a comparison shows both businesses almost never reply to Google reviews. The figures below are the example, not a measured result from a real shop.")}
      ${twoCol(
        { label: "Nearby shop, replies", value: "Rare", color: "#FF3232" },
        { label: "This shop, replies", value: "Rare", color: "#FF3232" }
      )}
      ${p("The point of the example: if nobody in a category replies, the first business to answer reviews consistently can look more active. Your market may not look like this.")}
      ${p("The first step is seeing your own numbers. One $9 report. No subscription.")}
      ${cta("Get your $9 spy report", BASE_URL + "/analyze")}
    `),
  },
  {
    subject: "An example: fine can still hide a gap",
    html: wrap(`
      ${h1("An illustrative example, not a customer.")}
      ${p("Picture a restaurant that feels fine. The rating is respectable, reviews come in, and traffic is steady. Fine is a risky place to stop looking.")}
      ${p("In this sketch, a report on the restaurant two doors down shows a similar star rating and a much higher rate of owner replies. The example does not claim a wait-time result or a ranking change.")}
      ${p("The point is the question the report is for: are you ahead, or does the other listing answer customers when you do not?")}
      ${cta("Get your $9 spy report", BASE_URL + "/analyze")}
    `),
  },
  {
    subject: "An example: a category where nobody replies",
    html: wrap(`
      ${h1("An illustrative example, not a customer.")}
      ${p("Picture a local service company with fewer reviews than the biggest competitor in town. In this sketch, both listings rarely get an owner reply.")}
      ${p("If that pattern is real in a category, answering the reviews you already have is a visible difference. This email does not claim a lead count, a rank, or a city.")}
      ${p("A $9 report shows whether that gap exists for your business. It is one charge, not a subscription.")}
      ${cta("See your own numbers. $9", BASE_URL + "/analyze")}
    `),
  },
];

const NURTURE: PoolEmail[] = [
  {
    subject: "The metric your competitors hope you never track.",
    html: wrap(`
      ${h1("The metric that changes everything.")}
      ${p("Most business owners obsess over star ratings. 'If I could just get to 4.5...'")}
      ${p("The star rating isn't what's moving Google Maps rankings in 2026.")}
      ${h2("It's response rate.")}
      ${p("There's a threshold - 90% - where something measurable happens:")}
      ${stat("+23%", "More Google Maps profile views")}
      ${stat("+18%", "More direction requests")}
      ${stat("3x", "More likely to turn a negative review into a positive outcome")}
      ${p("The average local business sits at 41%.")}
      ${p("That gap - from 41% to 90% - is your entire competitive opportunity in local search right now.")}
      ${h2("Here's what most people get wrong:")}
      ${p("They think they need more reviews. They don't.")}
      ${p("A business with 50 reviews and 92% response rate will consistently outrank a business with 300 reviews and a 30% response rate.")}
      ${p("Your competitor might be at 89% and pulling ahead right now. Or they might be at 23% and handing you the entire market.")}
      ${p("The $9 report tells you which one it is.")}
      ${cta("Find out where they actually stand - $9 →", BASE_URL + "/analyze")}
    `),
  },
  {
    subject: "The math that makes response rate = revenue.",
    html: wrap(`
      ${h1("Let's talk numbers.")}
      ${p("Business owners think about Google reviews as a reputation issue. It's actually a revenue issue.")}
      ${h2("Scenario A: You're at 41% response rate (industry average)")}
      ${p("→ Google Maps ranking: middle of the pack<br>→ Profile views: baseline<br>→ Calls from Maps: baseline")}
      ${h2("Scenario B: You're at 90%+ response rate")}
      ${p("→ +23% Google Maps profile views (documented)<br>→ +18% direction requests<br>→ Higher click-through rate - Google treats you as an active, quality business")}
      ${p("For a business doing $300K/year where 30% of customers come from Google Maps - that 23% increase in profile views translates to roughly $20,000–$30,000 in additional annual revenue.")}
      ${p("From responding to reviews faster.")}
      ${p("The question isn't whether this is worth doing.")}
      ${p("The question is whether your competitor is already doing it and pulling ahead right now.")}
      ${cta("Find out - $9 spy report →", BASE_URL + "/analyze")}
    `),
  },
  {
    subject: "Your competitor is building a moat. You may not be able to see it yet.",
    html: wrap(`
      ${h1("There's a point of no return.")}
      ${p("In local search, response rate advantages compound.")}
      ${p("Once a competitor establishes a 90%+ response rate and holds it for 6–12 months, the ranking advantage becomes extremely difficult to overcome without matching - and sustaining - their effort.")}
      ${p("It's not like a backlink gap you can close with a sprint. It's a behavioral signal built over hundreds of individual responses, over months.")}
      ${p("If your competitor is at 6 months of 90% response rate and you're at 0 - you need 6 months of your own just to get to even. And they'll be at 12 months by then.")}
      ${p("This is why acting early matters more than acting perfectly.")}
      ${p("A mediocre response sent today is worth more than a perfect response planned for next week.")}
      ${p("And a $9 report that shows you exactly how far the gap has grown is worth more than another month of guessing.")}
      ${cta("Check the gap - $9 →", BASE_URL + "/analyze")}
      ${p("Live Google data. 60 seconds.")}
    `),
  },
];

const SALES: PoolEmail[] = [
  {
    subject: "I'm going to be straight with you.",
    html: wrap(`
      ${h1("No pitch. Just this.")}
      ${p("You've been getting these emails. You've read the stories. You've seen the stats.")}
      ${p("So I'm not going to pretend you haven't seen the pitch.")}
      ${h2("Here it is, plainly:")}
      ${p("Competitor Review Spy is a $9 tool.")}
      ${p("It pulls live data from Google and shows you, side by side, exactly how your business compares to your top competitors on review count, average rating, 5-star share, and monthly velocity.")}
      ${p("It takes 60 seconds to run. It gives you data specific to your business and your market, pulled in real time. Then it tells you exactly what to do about what it finds.")}
      ${p("No subscription. No recurring charge. One report, one decision.")}
      ${p("If that's worth $9 to you right now:")}
      ${cta("Get my competitor report - $9 →", BASE_URL + "/analyze")}
      ${p("If it's not - genuinely, no hard feelings. You know where to find us when the moment is right.")}
      ${p("And when you're ready to start responding automatically:")}
      ${cta("Try ReviewReply AI →", REPLY_URL)}
    `),
  },
  {
    subject: "What does 28 days of not knowing actually cost?",
    html: wrap(`
      ${h1("28 days of not knowing.")}
      ${p("Here's what you've missed while thinking about it:")}
      ${p("→ Every review your competitor responded to while you went silent<br>→ Every ranking signal they built while you stayed at 41% response rate<br>→ Every customer who chose them because their 1-star had a response and yours didn't")}
      ${p("This isn't meant to make you feel bad. It's meant to make the cost of waiting real.")}
      ${p("$9 is less than a coffee. One report takes 60 seconds. The data it gives you is worth more than any marketing tip, SEO guide, or business book you'll read this year.")}
      ${p("Because it's specific to your business, your competitor, your market.")}
      ${p("Not an industry average. Not a guess. Their review count, rating, and monthly pace, right now, today.")}
      ${cta("Get my report - $9 →", BASE_URL + "/analyze")}
      ${p("Stop guessing. Start knowing.")}
    `),
  },
  {
    subject: "One stat. One decision. One $9 investment.",
    html: wrap(`
      ${h1("Make it simple.")}
      ${p("Let's cut through everything:")}
      ${stat("41%", "Average response rate - where most of your competitors are sitting right now")}
      ${stat("90%", "Where the top businesses in your market are heading")}
      ${p("The gap between those two numbers is the entire game.")}
      ${p("Everything else - star ratings, review count, SEO, ads - is secondary to this one metric in local search right now.")}
      ${p("$9 shows you exactly where your specific competitor sits on rating, review count, and monthly pace.")}
      ${p("Not an industry average. Their live Google numbers, today.")}
      ${p("One decision. $9. 60 seconds.")}
      ${cta("Get my spy report →", BASE_URL + "/analyze")}
      ${p("And if you want to close the gap automatically:")}
      ${cta("Try ReviewReply AI →", REPLY_URL)}
    `),
  },
];

// Final pool: story, nurture, sales, repeating. Total = 9.
export const FACEBOOK_POOL: PoolEmail[] = [
  STORY[0], NURTURE[0], SALES[0],
  STORY[1], NURTURE[1], SALES[1],
  STORY[2], NURTURE[2], SALES[2],
];

// Already queued indexes can sit past the first pass. Keep resolving them.
// New scheduling in the Sunday cron does not wrap.
export function getPoolEmail(stepIndex: number): PoolEmail {
  const length = FACEBOOK_POOL.length;
  const index = ((stepIndex % length) + length) % length;
  return FACEBOOK_POOL[index];
}
