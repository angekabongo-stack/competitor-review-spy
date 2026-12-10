import { SequenceEmail, wrap, h1, h2, p, stat, cta, twoCol, BASE_URL, REPLY_URL } from './shared';

export const LEADS_SEQUENCE: SequenceEmail[] = [
  {
    day: 2,
    subject: '68% of businesses are handing you free customers',
    html: wrap(`
      ${h1('68%. Read that twice.')}
      ${p('68% of businesses never respond to their negative Google reviews.')}
      ${p('Not a slow response. Not a bad response. Zero response.')}
      ${p('Every unanswered 1-star review is a customer who walked away twice - once when they had the bad experience, and again when the business said nothing.')}
      ${p('Meanwhile, the business that responds professionally to that same type of review?')}
      ${p('They get the next 10 customers who read that thread. Because people don\'t choose the business with perfect reviews. They choose the one that looks most accountable.')}
      ${h2('The question you should be asking:')}
      ${p('Is your competitor in the 68% - or are they already cleaning up your missed opportunities?')}
      ${p('A $9 Competitor Review Spy report tells you exactly where they stand. Review count, star rating, monthly velocity, and 5-star share. Side by side. Live Google data.')}
      ${cta('Find out which side they\'re on - $9 →', BASE_URL + '/analyze')}
      ${p('Stop guessing. Start knowing.')}
    `),
  },
  {
    day: 4,
    subject: 'I ran a $9 spy report. I wasn\'t ready for what I found.',
    html: wrap(`
      ${h1('The $9 wake-up call')}
      ${p('This is a story a lot of business owners tell us.')}
      ${p('They run a Competitor Review Spy report expecting to feel validated. They expect to see their competitor is sloppy, inconsistent, or behind.')}
      ${p('Instead, they get a wake-up call.')}
      ${p('Illustrative example, not a customer: two businesses in the same price range, with a wide gap in review count, star rating, and how many new reviews show up each month. The $9 report is how you see whether that gap is yours.')}
      ${p('The $9 didn\'t hurt. The data did.')}
      ${p('But that\'s the point. Data you can\'t see is a problem you can\'t fix. Data you CAN see is a problem with a clear starting line.')}
      ${h2('Where do you stand?')}
      ${p('You don\'t have to guess. One report. $9. 60 seconds to run.')}
      ${cta('Get my competitor report →', BASE_URL + '/analyze')}
      ${p('Side-by-side. Live Google data. No guessing.')}
    `),
  },
  {
    day: 7,
    subject: 'Your competitor has been responding to reviews all week',
    html: wrap(`
      ${h1('While you\'ve been reading...')}
      ${p('Your top competitor has responded to every review that came in this week.')}
      ${p('Or they haven\'t. And that gap is your opportunity.')}
      ${p('The only way to know is to look. And looking costs $9.')}
      ${stat('2.7 days', 'Average time businesses take to respond to a Google review')}
      ${stat('4 hours', 'What the top-ranked businesses in most categories average')}
      ${p('That 2.7-day gap isn\'t just about reputation. It\'s a ranking signal. Google reads response speed as an indicator of business quality. Fast responder = active business = higher placement.')}
      ${p('You could be the fast responder in your market. But you need to know where you stand first.')}
      ${cta('See where you stand vs your competitor - $9 →', BASE_URL + '/analyze')}
      ${p('No subscription. Instant results. Live Google data.')}
    `),
  },
  {
    day: 10,
    subject: 'An example: a shop that looked at replies instead of ads',
    html: wrap(`
      ${h1('An illustrative example, not a customer.')}
      ${p('Picture a clothing shop spending a few hundred dollars a month on ads while a nearby shop keeps the customers. In this sketch, a report shows both businesses rarely reply to reviews.')}
      ${twoCol(
        { label: 'Nearby shop, replies', value: 'Rare', color: '#FF3232' },
        { label: 'This shop, replies', value: 'Rare', color: '#FF3232' }
      )}
      ${p('The example is not a ranking result and not a savings claim. It is one sequence: see whether replies are the gap, then answer the reviews you have. ReviewReply AI is a separate tool for drafting those replies.')}
      ${p('Your first step is your own numbers. One $9 report. No subscription.')}
      ${cta('Get your $9 spy report', BASE_URL + '/analyze')}
    `),
  },
  {
    day: 14,
    subject: 'The 90% club nobody in local SEO talks about',
    html: wrap(`
      ${h1('There\'s a threshold that changes everything.')}
      ${p('It\'s 90%.')}
      ${p('Businesses that respond to 90% or more of their Google reviews unlock something most businesses never experience:')}
      ${stat('+23%', 'More Google Maps profile views')}
      ${stat('+18%', 'More direction requests')}
      ${stat('3x', 'More likely to convert a negative review to a positive one')}
      ${p('The average business sits at 41%. That means crossing 90% puts you in the top tier of your market - regardless of how many reviews you have or what your star rating is.')}
      ${h2('Here\'s what most people get wrong:')}
      ${p('They think they need more reviews. They don\'t. They need a higher response rate on the reviews they already have.')}
      ${p('A business with 50 reviews and a 92% response rate will outrank a business with 300 reviews and a 30% response rate. This has been documented across dozens of local markets.')}
      ${p('Your competitor might already know this. Or they might be sitting at 41% and leaving the door wide open for you.')}
      ${cta('Find out - $9 spy report →', BASE_URL + '/analyze')}
    `),
  },
  {
    day: 17,
    subject: 'Your competitor just checked their spy report. Did you?',
    html: wrap(`
      ${h1('The invisible war in your market.')}
      ${p('Right now, in your city, in your category, one of your competitors is paying closer attention to this stuff than you are.')}
      ${p('They know their response rate. They know yours. They know the gap. And they\'re using it.')}
      ${p('Every time a potential customer reads their 1-star review and sees a professional response - and then looks at your 1-star review and sees nothing - they make a decision. It doesn\'t feel like a decision. It feels like a feeling. But it\'s data.')}
      ${p('You cannot fix a gap you have not looked at.')}
      ${p('You signed up for a free preview of your review score. You saw the data. But seeing the data and acting on it are two different things.')}
      ${p('One $9 report shows you exactly where the gap is. Then you know exactly what to fix.')}
      ${cta('Get my $9 competitor report →', BASE_URL + '/analyze')}
    `),
  },
  {
    day: 21,
    subject: 'An example: a restaurant that felt fine',
    html: wrap(`
      ${h1('An illustrative example, not a customer.')}
      ${p('Picture a restaurant that feels fine. The rating is respectable and reviews are coming in. Fine can mean you stop looking.')}
      ${p('In this sketch, the place two doors down has a similar star rating and replies far more often. The email does not claim a wait time, a view count, or a rank.')}
      ${p('The $9 report is how you see whether that pattern is true for you.')}
      ${cta('Get your $9 spy report', BASE_URL + '/analyze')}
    `),
  },
  {
    day: 25,
    subject: 'Google just made your response rate 10x more important',
    html: wrap(`
      ${h1('The algorithm didn\'t wait for you.')}
      ${p('Google\'s 2026 review policy updates have been doing one thing consistently: making authentic review behavior matter more than ever.')}
      ${p('Fake reviews are being removed at record rates. Incentivized reviews are being flagged. Star ratings are becoming noisier.')}
      ${p('What can\'t be faked? A sustained, high response rate over 12-24 months. That\'s a behavioral signal - it tells Google this is a real business, run by real people, who genuinely care about their customers.')}
      ${stat('90%', 'Response rate threshold that triggers measurable ranking increases')}
      ${stat('41%', 'Where the average business currently sits')}
      ${p('The businesses building this habit today are laying a foundation their competitors can\'t shortcut their way around. Once you have 18 months of consistent, high-quality responses in Google\'s data, you\'re almost impossible to displace.')}
      ${p('Where does your competitor stand on this metric right now?')}
      ${cta('See for yourself - $9 →', BASE_URL + '/analyze')}
    `),
  },
  {
    day: 28,
    subject: 'Still thinking about it? Here\'s what 28 days costs.',
    html: wrap(`
      ${h1('28 days of not knowing.')}
      ${p('You signed up to get a preview of your Google review score almost a month ago.')}
      ${p('If you haven\'t run the full report yet, here\'s what you\'ve missed:')}
      ${p('→ Every review your competitor responded to while you went silent<br>→ Every ranking signal they built while you stayed at 41% response rate<br>→ Every customer who chose them because their 1-star had a response and yours didn\'t')}
      ${p('This isn\'t meant to make you feel bad. It\'s meant to make the cost of waiting real.')}
      ${p('$9 is less than a coffee order. One report takes 60 seconds. The data it gives you is worth more than any marketing tip, SEO guide, or business book you\'ll read this year.')}
      ${p('Because it\'s specific to your business, your competitor, your market.')}
      ${cta('Get my report - $9 →', BASE_URL + '/analyze')}
      ${p('Stop guessing. Start knowing.')}
    `),
  },
  {
    day: 32,
    subject: 'An example: three larger competitors, one gap',
    html: wrap(`
      ${h1('An illustrative example, not a customer.')}
      ${p('Picture a trade business up against three larger companies with more trucks, more staff, and more reviews.')}
      ${p('In this sketch, a report shows that size did not come with replies. Everyone on the page rarely answers reviews. That is a hypothesis to test, not a result we are reporting from a real company.')}
      ${twoCol(
        { label: 'Larger competitors', value: 'Few replies', color: '#FF3232' },
        { label: 'Smaller business', value: 'Few replies', color: '#FF3232' }
      )}
      ${p('One $9 report can check up to three competitors. It does not promise revenue or rank.')}
      ${cta('See your own gap. $9', BASE_URL + '/analyze')}
    `),
  },
  {
    day: 35,
    subject: 'The math that makes response rate = revenue',
    html: wrap(`
      ${h1('Let\'s talk numbers.')}
      ${p('Business owners often think about Google reviews as a reputation issue. But it\'s actually a revenue issue. Here\'s the math:')}
      ${h2('Scenario A: You\'re at 41% response rate (industry average)')}
      ${p('→ Google Maps ranking: middle of the pack<br>→ Profile views: baseline<br>→ Calls from Maps: baseline<br>→ Annual revenue from Google: baseline')}
      ${h2('Scenario B: You\'re at 90%+ response rate')}
      ${p('→ +23% Google Maps profile views (documented)<br>→ +18% direction requests<br>→ Higher click-through rate (active business signal)<br>→ Negative reviews more likely to be resolved')}
      ${p('For a business doing $300K/year where 30% of customers come from Google Maps - that 23% increase in profile views translates to roughly $20,000–$30,000 in additional annual revenue.')}
      ${p('From responding to reviews faster.')}
      ${p('The question isn\'t whether this is worth doing. The question is whether your competitor is already doing it and pulling ahead of you right now.')}
      ${cta('Find out - $9 spy report →', BASE_URL + '/analyze')}
    `),
  },
  {
    day: 38,
    subject: 'Unpopular opinion: by 2027, this beats your star rating',
    html: wrap(`
      ${h1('The metric that\'s taking over.')}
      ${p('Here\'s an unpopular opinion that\'s becoming harder to argue with:')}
      ${p('By 2027, your Google review response rate will matter more than your star rating for local search rankings.')}
      ${p('Here\'s the case:')}
      ${p('Star ratings are increasingly unreliable. Fake reviews, incentivized posts, and review gating have polluted the signal. Google knows this and is actively removing fraudulent reviews at record rates.')}
      ${p('What can\'t be easily gamed? A sustained, high response rate over 12-24 months. That\'s a behavioral signal that takes real time to build. You can\'t buy it overnight.')}
      ${p('The businesses starting to build this habit now - in 2026 - will own local search in 2028. The ones waiting? They\'ll be trying to catch up against a lead that compounds every month.')}
      ${p('A star rating is what customers see first. A reply is the public sign that someone is still minding the listing.')}
      ${cta('See where you stand vs your competitor →', BASE_URL + '/analyze')}
    `),
  },
  {
    day: 42,
    subject: 'For agency owners: the $9 tool that saves client relationships',
    html: wrap(`
      ${h1('Your client just asked the question you dread.')}
      ${p('"Why does our competitor rank above us on Google Maps?"')}
      ${p('Most agencies answer with guesswork. "It\'s probably their backlink profile." "Their website is more optimized." "They might have more reviews."')}
      ${p('Guesswork isn\'t a strategy. And clients who get guesswork start looking for agencies who have answers.')}
      ${h2('The $9 answer:')}
      ${p('A Competitor Review Spy report gives you a live, side-by-side breakdown of your client\'s Google review performance vs their top competitor. Response rate, review count, star rating - all of it.')}
      ${p('Pull it up in the meeting. Walk through it. Show them exactly where the gap is.')}
      ${p('That\'s not an agency that guesses. That\'s an agency that has data.')}
      ${stat('$9', 'Cost per report')}
      ${stat('$250–500/month', 'What you can charge for monthly competitive monitoring')}
      ${stat('Priceless', 'The client retention value of having the answer')}
      ${cta('Get your first agency report - $9 →', BASE_URL + '/analyze')}
    `),
  },
  {
    day: 46,
    subject: 'Last warning: your competitor is building a moat you can\'t cross',
    html: wrap(`
      ${h1('There\'s a point of no return.')}
      ${p('In local search, response rate advantages compound. Once a competitor establishes a 90%+ response rate and holds it for 6-12 months, the ranking advantage they build becomes extremely difficult to overcome without matching - and sustaining - their effort.')}
      ${p('It\'s not like a backlink gap you can close with a sprint. It\'s a behavioral signal built over hundreds of individual responses, over months.')}
      ${p('If your competitor is at 6 months of 90% response rate and you\'re at 0 - you need 6 months of your own just to get to even. And they\'ll be at 12 months by then.')}
      ${p('This is why acting early matters more than acting perfectly.')}
      ${p('A mediocre response sent today is worth more than a perfect response planned for next week.')}
      ${p('And a $9 report that shows you exactly how far the gap has grown is worth more than another month of guessing.')}
      ${cta('Check the gap - $9 →', BASE_URL + '/analyze')}
    `),
  },
  {
    day: 50,
    subject: 'An example: a service category where replies are rare',
    html: wrap(`
      ${h1('An illustrative example, not a customer.')}
      ${p('Picture a local service company with fewer reviews than the largest competitor, and both listings rarely get an owner reply.')}
      ${p('If that is true in your category, answering the reviews you already have is a visible difference. This email does not claim a lead count, a rank, or a city. ReviewReply AI is a separate tool if you want help drafting replies.')}
      ${p('A $9 report shows whether the gap is real for you.')}
      ${cta('See your own numbers. $9', BASE_URL + '/analyze')}
    `),
  },
  {
    day: 54,
    subject: 'One stat. One decision. One $9 investment.',
    html: wrap(`
      ${h1('Make it simple.')}
      ${p('You\'ve been on this list for 54 days. You\'ve seen the stories, the stats, the case studies.')}
      ${p('Let\'s make this as simple as possible:')}
      ${stat('41%', 'Average response rate - where most of your competitors are right now')}
      ${stat('90%', 'Where the top businesses in your market are, or are heading')}
      ${p('The gap between those two numbers is the entire game. Everything else - star ratings, review count, SEO, ads - is secondary to this one metric in local search right now.')}
      ${p('$9 shows you exactly where your specific competitor sits on rating, review count, and monthly pace.')}
      ${p('Not an industry average. Not a guess. Their live Google numbers, right now, today.')}
      ${p('One decision. $9. 60 seconds.')}
      ${cta('Get my spy report →', BASE_URL + '/analyze')}
    `),
  },
  {
    day: 57,
    subject: 'Still with us? Here\'s something we haven\'t shared yet.',
    html: wrap(`
      ${h1('For the ones still paying attention.')}
      ${p('You\'ve been with us for almost two months. You\'ve read the stories, the stats, the case studies.')}
      ${p('If you haven\'t run a spy report yet, I genuinely want to know why. Reply to this email - I read every response.')}
      ${p('But if you\'re still here because you\'re thinking about it - here\'s the one thing I haven\'t said directly yet:')}
      ${p('The businesses who run the report and see good news feel relieved and get complacent.')}
      ${p('The businesses who run the report and see bad news feel uncomfortable - and then get to work.')}
      ${p('Both outcomes are valuable. But the second one is what changes businesses.')}
      ${p('Which one do you think you\'ll get?')}
      ${cta('Find out - $9 →', BASE_URL + '/analyze')}
      ${p('And if you\'re ready to start responding like the top businesses in your market:')}
      ${cta('Try ReviewReply AI →', REPLY_URL)}
    `),
  },
  {
    day: 60,
    subject: 'Final email: the businesses that acted vs the ones that didn\'t',
    html: wrap(`
      ${h1('Two months. One decision.')}
      ${p('This is the last email in this series. We\'ve shared everything we know about Google review response rates, local search rankings, and what separates the businesses at the top from the ones left wondering why.')}
      ${p('Here\'s the honest summary:')}
      ${p('The businesses that ran the spy report and acted on the data are building an advantage that compounds every month. Their review count is climbing. Their rankings are moving. Their competitors are starting to notice.')}
      ${p('The businesses that read the emails and didn\'t act - they\'re still at 41%. And the window to get ahead of the curve without fighting uphill is quietly closing.')}
      ${p('There\'s no trick here. No secret tactic. Just one metric - response rate - and the discipline to improve it.')}
      ${h2('If you do one thing today:')}
      ${cta('Run your $9 spy report →', BASE_URL + '/analyze')}
      ${p('See exactly where your competitor stands. See exactly where you stand. Then decide what to do with that information.')}
      ${p('And if you\'re ready to close the gap automatically:')}
      ${cta('Try ReviewReply AI →', REPLY_URL)}
      ${p('Thank you for being on this list. Whatever you decide - we\'re rooting for you.')}
    `),
  },
];
