import { SequenceEmail, wrap, h1, h2, p, stat, cta, twoCol, BASE_URL, REPLY_URL } from './shared';

export const FACEBOOK_LEADS_SEQUENCE: SequenceEmail[] = [
  {
    day: 0,
    subject: "You showed up. Most business owners don't.",
    html: wrap(`
      ${h1("You showed up. Most don't.")}
      ${p("You saw an ad about Google reviews. You read it. You opted in.")}
      ${p("That already puts you ahead of the business owner who scrolled past, told themselves they'd deal with it later, and went back to running their business blind.")}
      ${p("So let me respect your time and be direct.")}
      ${h2("Here's what's actually at stake.")}
      ${p("Right now, your top competitor is either building a Google review advantage you don't have - or they're sitting on the same blindspot you are.")}
      ${p("Both scenarios are worth knowing.")}
      ${p("If they're ahead: you need to know by how much, and where to close the gap.")}
      ${p("If they're not: you have a window to move first. Those windows don't stay open.")}
      ${stat("41%", "Average Google review response rate for local businesses - the easiest benchmark to beat in most markets")}
      ${p("Over the next couple of weeks, I'll use illustrative examples of how that gap can show up. They are not customer stories and they are not quotes.")}
      ${p("And if you want to skip ahead and just see your own data:")}
      ${cta("See your competitor's actual numbers - $9 →", BASE_URL + "/analyze")}
      ${p("Live Google data. 60 seconds. No subscription.")}
    `),
  },
  {
    day: 3,
    subject: "An example: ads down, replies up",
    html: wrap(`
      ${h1("An illustrative example, not a customer.")}
      ${p("Picture a clothing shop spending about $800 a month on ads while a nearby shop keeps winning the same customers.")}
      ${p("In this sketch, both businesses almost never reply to reviews. If nobody in a category replies, the first one to start is easier to notice. That is the example. It is not a rank, a city, or a savings claim.")}
      ${twoCol(
        { label: "Nearby shop, replies", value: "Rare", color: "#FF3232" },
        { label: "This shop, replies", value: "Rare", color: "#FF3232" }
      )}
      ${p("Your market might not look like this. One $9 report shows the live numbers. No subscription.")}
      ${cta("Get your $9 spy report", BASE_URL + "/analyze")}
    `),
  },
  {
    day: 7,
    subject: "The metric your competitors hope you never track.",
    html: wrap(`
      ${h1("The metric that changes everything.")}
      ${p("Most business owners obsess over star ratings.")}
      ${p('"If I could just get to 4.5..."')}
      ${p("The star rating isn't what's moving Google Maps rankings in 2026.")}
      ${h2("It's response rate.")}
      ${p("There's a threshold - 90% - where something measurable and documented happens:")}
      ${stat("+23%", "More Google Maps profile views")}
      ${stat("+18%", "More direction requests")}
      ${stat("3x", "More likely to turn a negative review into a positive outcome")}
      ${p("The average local business sits at 41%.")}
      ${p("That gap - from 41% to 90% - is your entire competitive opportunity in local search right now.")}
      ${h2("Here's what most people get wrong:")}
      ${p("They think they need more reviews. They don't.")}
      ${p("They need a higher response rate on the reviews they already have.")}
      ${p("A business with 50 reviews and a 92% response rate will consistently outrank a business with 300 reviews and a 30% response rate. Across industries. Across markets.")}
      ${p("Your competitor might be at 89% and pulling ahead while you read this. Or they might be at 23% and handing you the entire market.")}
      ${p("The $9 report tells you which one it is. Live Google data.")}
      ${cta("Find out where they actually stand - $9 →", BASE_URL + "/analyze")}
      ${p("60 seconds to run. No subscription. Just the data.")}
    `),
  },
  {
    day: 12,
    subject: "An example: fine can still hide a gap",
    html: wrap(`
      ${h1("An illustrative example, not a customer.")}
      ${p("Picture a restaurant that feels fine. The rating is respectable, reviews come in, and traffic is steady.")}
      ${p("In this sketch, the place nearby has a similar star rating and replies much more often. The example does not claim a wait time, a view count, or a rank.")}
      ${p("The question the report answers is simpler: who is replying, and who is not?")}
      ${cta("Get your $9 spy report", BASE_URL + "/analyze")}
    `),
  },
  {
    day: 17,
    subject: "I'm going to be straight with you.",
    html: wrap(`
      ${h1("No pitch. Just this.")}
      ${p("You've been getting these emails for a couple of weeks.")}
      ${p("You've read the stories. You've seen the stats. You know the premise.")}
      ${p("So I'm not going to pretend you haven't seen the pitch.")}
      ${h2("Here it is, plainly:")}
      ${p("Competitor Review Spy is a $9 tool.")}
      ${p("It pulls live data from Google and shows you, side by side, exactly how your business compares to your top competitors on review count, average rating, 5-star share, and monthly velocity.")}
      ${p("It takes 60 seconds to run.")}
      ${p("It gives you data you can't get anywhere else, because it's specific to your business and your market, pulled in real time.")}
      ${p("And then it tells you exactly what to do about what it finds.")}
      ${p("No subscription. No recurring charge. One report, one decision.")}
      ${p("If that's worth $9 to you right now:")}
      ${cta("Get my competitor report - $9 →", BASE_URL + "/analyze")}
      ${p("If it's not - genuinely, no hard feelings. You know where to find us when the moment is right.")}
      ${p("Either way, you now know which review gaps are worth closing. That part was always free.")}
      ${p("And when you're ready to start responding automatically - like the businesses in these emails did:")}
      ${cta("Try ReviewReply AI →", REPLY_URL)}
      ${p("Thank you for being here.")}
      ${p("The Competitor Review Spy team")}
    `),
  },
];
