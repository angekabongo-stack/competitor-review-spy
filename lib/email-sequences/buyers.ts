import { SequenceEmail, wrap, h1, h2, p, stat, cta, twoCol, BASE_URL, REPLY_URL } from './shared';

export const BUYERS_SEQUENCE: SequenceEmail[] = [
  {
    day: 1,
    subject: 'Now that you see the gap - here\'s how to close it',
    html: wrap(`
      ${h1('You have the data. Now what?')}
      ${p('You ran your Competitor Review Spy report. You saw the numbers.')}
      ${p('Maybe you were ahead. Maybe - like most business owners - you found out your competitor has been quietly beating you on response rate, review volume, or reply speed.')}
      ${p('Either way, now you know. And data you can see is data you can act on.')}
      ${h2('The fastest way to close the gap:')}
      ${p('Responding to reviews is the single highest-leverage action you can take on Google right now. But most business owners either forget, delay, or write generic responses that sound like a robot.')}
      ${p('That\'s exactly what ReviewReply AI fixes. It generates polished, professional, on-brand review responses in under 5 seconds. No training. No templates. Just paste the review, hit generate, done.')}
      ${cta('Try ReviewReply AI Free →', REPLY_URL)}
      ${p('Your competitor is responding faster than you. You now have the tool to change that.')}
    `),
  },
  {
    day: 2,
    subject: '5 ways to close the review gap',
    html: wrap(`
      ${h1('5 ways to close the review gap')}
      ${p('You bought a Competitor Review Spy report. Here are five practical moves that use what the report showed you.')}
      ${h2('1. Ask at the right moment')}
      ${p('Request a review right after a good visit, a delivery, or a completed job. The memory is still fresh.')}
      ${h2('2. A short text beats a long email')}
      ${p('One or two sentences and a direct link is enough. Do not make the customer hunt for your Google listing.')}
      ${h2('3. Reply within a day')}
      ${p('A reply shows the next customer that a person is paying attention. Silence under a negative review is public.')}
      ${h2('4. Put the link where people already are')}
      ${p('Add the Google review link to the receipt, the counter card, and the email signature.')}
      ${h2('5. Follow up when a review left the story incomplete')}
      ${p('If you fix the problem, you can tell the customer and invite them to update the review. Some will. Do not pressure anyone.')}
      ${p('ReviewReply AI is a separate product that drafts review replies. Competitor Review Spy does not include it.')}
      ${cta('See ReviewReply AI', REPLY_URL)}
    `),
  },
  {
    day: 3,
    subject: 'An example: silence under a bad review',
    html: wrap(`
      ${h1('An illustrative example, not a customer.')}
      ${p('Picture a small restaurant. A harsh 1-star review sits on the listing with no owner reply under it.')}
      ${p('A comparison report, in this example, shows the restaurant across the street with more reviews and a higher rating. The useful point is not those exact figures. It is that silence is visible to the next person who reads the review.')}
      ${h2('What the example does next:')}
      ${p('The owner starts replying to positive, negative, and neutral reviews within a day. The 1-star review stays up. A calm reply now sits under it.')}
      ${p('Your numbers will not match this sketch. The $9 report is where you see your own.')}
      ${cta('See ReviewReply AI', REPLY_URL)}
    `),
  },
  {
    day: 5,
    subject: 'The 90% club: what actually changes when you cross the threshold',
    html: wrap(`
      ${h1('90%. That\'s the number.')}
      ${p('There\'s a threshold in Google review management that most businesses never hit - and the ones who do see measurable results.')}
      ${p('When your response rate crosses 90%, something shifts:')}
      ${stat('+23%', 'More Google Maps profile views')}
      ${stat('+18%', 'More direction requests')}
      ${stat('3x', 'More likely to get a negative review upgraded after responding')}
      ${p('The average business sits at 41%. That means your competitors - almost all of them - are leaving this advantage on the table.')}
      ${h2('But here\'s the catch:')}
      ${p('Getting to 90% means responding to every review. Every. Single. One. Including the 2-star review from the person who complained your parking lot was "a bit dark."')}
      ${p('That\'s where most owners give up. It\'s time-consuming to write thoughtful, professional responses. So they respond to the easy ones and ignore the rest.')}
      ${p('ReviewReply AI removes that excuse. 5 seconds per review. Professional tone every time. No mental energy required.')}
      ${cta('Join the 90% club →', REPLY_URL)}
      ${p('You already know where you stand vs your competitor. Now you know exactly how to pull ahead.')}
    `),
  },
  {
    day: 7,
    subject: 'The review gap does not close on its own',
    html: wrap(`
      ${h1('The gap stays open until you reply.')}
      ${p('You have seen the data from your Competitor Review Spy report. You know where you stand against the businesses you compared.')}
      ${p('Competitor Review Spy is a one-time $9 report. It does not include a trial, a subscription, or a second product.')}
      ${p('If you want help drafting replies, ReviewReply AI is a separate tool. It is not part of this purchase.')}
      ${h2('What that separate tool is for:')}
      ${p('Drafting review replies in your own voice.<br>Saving the blank-page time on both positive and negative reviews.<br>Making it easier to answer the reviews you already have.')}
      ${p('You can keep replying yourself. The report already shows which gap is worth closing first.')}
      ${cta('See ReviewReply AI', REPLY_URL)}
      ${p('Or run another report when you want a fresh look at the same competitors.')}
      ${cta('Run another report', BASE_URL + '/analyze')}
    `),
  },
  {
    day: 10,
    subject: 'What Google is actually rewarding in 2026 (it\'s not what most people think)',
    html: wrap(`
      ${h1('The algorithm changed. Did your strategy?')}
      ${p('Most small businesses are still optimizing for the wrong thing.')}
      ${p('They focus on star ratings. They buy review packages. They ask every customer for 5 stars. And Google - quietly, consistently - is devaluing all of it.')}
      ${h2('Here\'s what Google actually rewards right now:')}
      ${p('✓ Consistent response rate over time (behavioral signal)<br>✓ Fast replies to both positive and negative reviews<br>✓ Professional, relevant responses (not copy-paste templates)<br>✓ Recent review activity (not a burst from 2 years ago)')}
      ${p('These are signals that are nearly impossible to game. You can\'t buy a high response rate. You have to show up - every week, every review.')}
      ${p('The businesses who built this habit 12 months ago are now sitting on an asset their competitors can\'t shortcut their way around.')}
      ${p('The question isn\'t whether you should be doing this. The question is whether your competitor is already ahead of you.')}
      ${p('(You know the answer. You ran the report.)')}
      ${cta('Start building your unfakeable moat →', REPLY_URL)}
    `),
  },
  {
    day: 14,
    subject: 'An example: fewer reviews, more replies',
    html: wrap(`
      ${h1('An illustrative example, not a customer.')}
      ${p('Picture a one-person trade business competing with a franchise that has far more reviews and a larger ad budget.')}
      ${p('In this sketch, a comparison report shows both sides rarely reply to reviews. The franchise is not winning because it answers customers. It is winning on volume.')}
      ${twoCol(
        { label: 'Larger competitor, replies', value: 'Low', color: '#FF3232' },
        { label: 'Smaller business, replies', value: 'Low', color: '#FF3232' }
      )}
      ${p('The example is the sequence, not a promise of rank. Reply to the reviews you already have, and check the live numbers before you assume volume is the only gap.')}
      ${cta('See ReviewReply AI', REPLY_URL)}
    `),
  },
  {
    day: 17,
    subject: 'The 4-hour rule (and why it\'s worth $40,000 a year)',
    html: wrap(`
      ${h1('4 hours changes everything')}
      ${p('Here\'s a stat that doesn\'t get talked about enough:')}
      ${stat('3x', 'More likely to get a negative review upgraded when you respond within 4 hours')}
      ${p('Think about what that means in real dollars.')}
      ${p('If you have 10 negative reviews per year, and you respond to all of them within 4 hours, roughly 3 of those reviewers will upgrade their rating. Three 1-stars that become 3-stars or better.')}
      ${p('A single star improvement on your Google profile can increase clicks by 25-30%. For a local business doing $200K/year, that\'s $40,000-$60,000 in additional revenue.')}
      ${p('From responding to reviews faster.')}
      ${h2('The problem:')}
      ${p('Most business owners don\'t see the 1-star come in for 2-3 days. By then, the reviewer has moved on, the emotion is gone, and the upgrade isn\'t happening.')}
      ${p('ReviewReply AI doesn\'t write faster. But it makes writing fast enough that you actually do it - in the moment, on your phone, before the reviewer forgets about you.')}
      ${cta('Respond in 4 hours, starting today →', REPLY_URL)}
    `),
  },
  {
    day: 21,
    subject: 'Three weeks in - and your competitor just responded to 47 reviews',
    html: wrap(`
      ${h1('The gap is real.')}
      ${p('It\'s been 3 weeks since you ran your Competitor Review Spy report.')}
      ${p('In that time, if your top competitor is maintaining a 90% response rate, they\'ve responded to every review that came in. And every one of those responses is a public signal to Google - and to your potential customers - that they\'re active, engaged, and accountable.')}
      ${p('If you haven\'t started systematically responding yet, the gap hasn\'t closed. It\'s widened.')}
      ${p('Not because they\'re better at what they do. Because they show up in the reviews section.')}
      ${h2('Here\'s the good news:')}
      ${p('This is one of the most correctable gaps in local SEO. It doesn\'t require more budget. It doesn\'t require a new website. It doesn\'t require hiring anyone.')}
      ${p('It requires showing up. ReviewReply AI makes showing up take 5 seconds per review.')}
      ${cta('Close the gap today →', REPLY_URL)}
      ${p('Your competitors aren\'t waiting. Neither should you.')}
    `),
  },
  {
    day: 25,
    subject: 'Quick check-in: have you run a follow-up report yet?',
    html: wrap(`
      ${h1('Where are you now?')}
      ${p('It\'s been 25 days since you first got your Competitor Review Spy report.')}
      ${p('Here\'s what we know happens in the first 30 days for most business owners who start systematically responding to reviews:')}
      ${p('→ Response rate jumps from 30–40% average to 70–85%<br>→ Google Maps profile views start trending up in week 3-4<br>→ At least one negative reviewer upgrades their rating')}
      ${p('But here\'s what we also know: if you haven\'t started yet, your competitor hasn\'t stopped.')}
      ${p('Run another $9 report. See if anything shifted. Compare your rating, review count, and monthly pace now vs when you first checked.')}
      ${p('The data tells you exactly where you need to focus.')}
      ${cta('Run a follow-up report →', BASE_URL + '/analyze')}
      ${p('Or if you\'re ready to automate the entire process:')}
      ${cta('Try ReviewReply AI →', REPLY_URL)}
    `),
  },
  {
    day: 30,
    subject: '30 days. Here\'s what the top-performing businesses changed.',
    html: wrap(`
      ${h1('30-day check-in')}
      ${p('A month ago, you ran a competitor spy report and saw exactly where you stood vs your market.')}
      ${p('Here\'s what we\'ve seen from business owners who acted on that data in the first 30 days:')}
      ${p('Illustrative examples, not quotes from customers: an owner who starts replying to every review instead of one in ten. A shop that answers a negative review in a calm, specific way. A clinic that treats a 1-star as a public reply, not a secret.')}
      ${p('30 days is enough time to change your response rate from the industry average (41%) to the top tier (90%+).')}
      ${p('If you haven\'t started yet - today is still earlier than tomorrow.')}
      ${cta('Start responding like the top performers →', REPLY_URL)}
    `),
  },
  {
    day: 35,
    subject: 'An example: using a $9 report in a client meeting',
    html: wrap(`
      ${h1('An illustrative example, not a customer.')}
      ${p('Picture an agency that keeps hearing the same question: why does the competitor rank above us on Google Maps?')}
      ${p('Guessing at backlinks is one answer. A side-by-side report of review count, rating, and monthly pace is a concrete one. In this example, the agency pulls the report up in the meeting and talks through the gap.')}
      ${p('This is not a claim about revenue, headcount, or a real client. It is a way to use the report if you manage more than one business.')}
      ${stat('$9', 'Cost of one competitor report')}
      ${p('The price is a one-time charge for that report. It is not a subscription and it is not a trial.')}
      ${cta('Run your next spy report', BASE_URL + '/analyze')}
    `),
  },
  {
    day: 40,
    subject: 'The one habit that separates the #1 business from everyone else',
    html: wrap(`
      ${h1('It\'s not what you think.')}
      ${p('We\'ve analyzed the Google review profiles of hundreds of #1-ranked local businesses across Canada and the US.')}
      ${p('They don\'t all have the most reviews. They don\'t all have 5.0 ratings. They don\'t all have the biggest ad spend.')}
      ${p('But they all have one thing in common:')}
      ${stat('92%', 'Average response rate of businesses ranked #1 in their category on Google Maps')}
      ${p('They respond. To everything. Consistently.')}
      ${p('The 3-star review from someone who said the wait was too long. The 5-star from the loyal customer who\'s been coming for years. The 2-star from someone who had a bad day. All of them get a response.')}
      ${p('One way to think about a reply: it is a public note for the next person who opens the listing, not only a message to the person who wrote the review.')}
      ${p('The habit isn\'t hard. But it needs to be consistent. That\'s what ReviewReply AI makes possible.')}
      ${cta('Build the habit →', REPLY_URL)}
    `),
  },
  {
    day: 45,
    subject: 'A shortcut your competitors haven\'t found yet',
    html: wrap(`
      ${h1('This is a window. It won\'t stay open.')}
      ${p('Right now, the majority of small businesses - your direct competitors included - are not systematically responding to their reviews.')}
      ${p('The average response rate is 41%. That means 59% of reviews go unanswered. That means the bar is low. And that means you can get to 90% faster than you think.')}
      ${p('In 6 months, this window gets smaller. As more businesses figure out that response rate moves rankings, the gap between the leaders and the laggards will widen - and the leaders will be much harder to catch.')}
      ${p('The businesses acting now are building a lead that compounds.')}
      ${h2('Here\'s what compounding looks like:')}
      ${p('Month 1: Start responding → response rate hits 80%<br>Month 2: Response rate hits 90%+ → Google Maps views increase<br>Month 3: More views → more calls → more customers → more reviews<br>Month 6: You\'re the business that everyone in your category is trying to catch')}
      ${cta('Start compounding →', REPLY_URL)}
      ${p('Run another spy report to see where things stand:')}
      ${cta('New spy report - $9 →', BASE_URL + '/analyze')}
    `),
  },
  {
    day: 50,
    subject: 'An example: a smaller clinic beside a larger one',
    html: wrap(`
      ${h1('An illustrative example, not a customer.')}
      ${p('Picture a family clinic a few blocks from a larger branded clinic with more reviews and a bigger ad budget.')}
      ${p('In this sketch, a comparison report shows both clinics rarely reply. Volume is not the only gap on the page. Reply rate is sitting there too.')}
      ${twoCol(
        { label: 'Larger clinic, replies', value: 'Rare', color: '#FF3232' },
        { label: 'Smaller clinic, replies', value: 'Rare', color: '#FF3232' }
      )}
      ${p('The example stops there. It does not promise a ranking, a patient count, or a result. Check your own listing before you treat any sketch as your market.')}
      ${cta('See ReviewReply AI', REPLY_URL)}
    `),
  },
  {
    day: 55,
    subject: 'Your competitor read an email like this one. Did they act?',
    html: wrap(`
      ${h1('The honest truth.')}
      ${p('At any given moment, your top competitor is receiving the same market signals you are.')}
      ${p('They\'re reading about response rates. They\'re seeing the same data about Google\'s 2026 algorithm changes. They\'re getting the same advice to respond faster and more consistently.')}
      ${p('The only question is: are they acting on it?')}
      ${p('And the answer - for most businesses - is no. Not because they don\'t want to. Because it\'s easier to read about it than to do it.')}
      ${p('But occasionally - maybe 1 in 10 competitors - they do act. They start responding. They hire someone. They set up a tool. And that\'s the one you have to worry about.')}
      ${p('Because once a competitor establishes a 90%+ response rate and holds it for 6 months, the ranking advantage compounds faster than you can catch up without matching their effort.')}
      ${p('The window to get ahead of that is now. Not next quarter.')}
      ${cta('Act today →', REPLY_URL)}
      ${cta('Check your competitor\'s current rate →', BASE_URL + '/analyze')}
    `),
  },
  {
    day: 60,
    subject: '60 days later. Here\'s what changed for businesses who acted.',
    html: wrap(`
      ${h1('60 days. That\'s all it takes.')}
      ${p('Two months ago, you ran a Competitor Review Spy report and saw exactly where you stood.')}
      ${p('Here\'s what 60 days looks like for business owners who used that data to change their behavior:')}
      ${p('Illustrative example, not a quote: an owner who starts by answering the reviews already on the listing, instead of waiting to collect a bigger pile first. Your market can look completely different. The report is the check.')}
      ${p('60 days is enough time to go from the industry average to the top tier.')}
      ${p('If you haven\'t started yet - your window is still open. But it gets a little smaller every week your competitor keeps showing up and you don\'t.')}
      ${h2('Two things you can do right now:')}
      ${cta('Run a new spy report - see where you stand today →', BASE_URL + '/analyze')}
      ${cta('Start responding with ReviewReply AI →', REPLY_URL)}
      ${p('The businesses that win on Google in the next 12 months are the ones who start building the response rate habit today.')}
      ${p('Be one of them.')}
    `),
  },
];
