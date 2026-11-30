export const agency = {
  name: 'AibitSpace',
  // Set this to your real inbox to enable the optional email handoff.
  email: import.meta.env.VITE_CONTACT_EMAIL || '',
};

export const commitments = [
  { title: 'Clarity, from day one.', quote: 'You’ll always know what we’re doing, why we’re doing it, and what we’re learning.' },
  { title: 'Your goals become our goals.', quote: 'We connect the creative idea to the business ambition. Every channel has a purpose. Every decision has a reason.' },
  { title: 'Built to work with you.', quote: 'A close partnership, an honest conversation, and a team that keeps looking for your next opportunity.' },
];

export const projects = {
  aurelia: { name: 'Aurelia', service: 'Brand strategy & creative', color: '#e8d5bc', ink: '#3f3025', headline: 'Confidence, in its own light.', description: 'An illustrative skincare launch built around an uncomplicated idea: everyday care should feel personal, reassuring, and beautifully simple.', challenge: 'In a category filled with elaborate promises, the creative challenge is to give a new brand a clear, credible reason to be chosen.', approach: ['A positioning platform focused on everyday confidence.', 'Warm art direction, a recognizable visual identity, and a consistent brand voice.', 'A coordinated launch across social creative, landing pages, and email.'], next: 'The next step would be audience research and a creative testing plan. This is a campaign concept; no client results are claimed.' },
  northwind: { name: 'Northwind', service: 'Performance & paid social', color: '#263d34', ink: '#fff', headline: 'Out there. Starts here.', description: 'A concept campaign for an outdoor brand that turns the feeling of the next adventure into a clear invitation to begin.', challenge: 'Connect aspirational creative to a practical shopping journey, giving the audience useful reasons to explore the collection.', approach: ['Audience segments built around different outdoor motivations.', 'A modular library of imagery, messages, and paid-social formats.', 'Landing-page messaging that carries the campaign idea through to conversion.'], next: 'Before media launches, define acquisition targets, measurement, and a learning agenda. All creative shown is illustrative.' },
  loop: { name: 'Looop', service: 'Social media & content', color: '#c9ff6a', ink: '#192614', headline: 'Good energy. On repeat.', description: 'A social-first wellness concept designed around small rituals, encouraging content, and an identity with a little playful energy.', challenge: 'Build a recognizable content world without relying on endless promotional posts or unsubstantiated wellness claims.', approach: ['Editorial pillars around rituals, useful education, and community.', 'Distinctive, repeatable visual formats built for small screens.', 'A creator brief that encourages personal stories and transparent promotion.'], next: 'A real engagement would begin with audience listening and an agreed editorial plan. This is not a live client campaign.' },
  velo: { name: 'Vélo', service: 'SEO & conversion strategy', color: '#d7e1d4', ink: '#25352a', headline: 'Your city. A new pace.', description: 'An organic-growth concept for a city cycling brand, joining useful search content to a simpler purchase journey.', challenge: 'Help people navigate the practical questions of urban cycling, from choosing a bike to understanding the everyday experience.', approach: ['Search-intent mapping around real purchase questions.', 'Useful guides connected to clear category and product pages.', 'A measurement plan for qualified traffic and key journey milestones.'], next: 'Technical auditing and baseline measurement would come before any claims about impact. This is an illustrative strategy.' },
  offscript: { name: 'Offscript', service: 'Integrated launch campaign', color: '#ed4c18', ink: '#201914', headline: 'Less same. More you.', description: 'A bold brand-launch concept that brings the same central idea to life across paid media, social content, email, and the website.', challenge: 'Make a new brand recognizable quickly, while preserving a clear message across very different formats.', approach: ['One central launch proposition with a flexible creative system.', 'A coordinated channel plan covering awareness and consideration.', 'A landing-page story and email sequence that continue the conversation.'], next: 'A launch roadmap would define owners, budgets, creative testing, and reporting. No performance history is implied.' },
};

export const articles = {
  brand: { category: 'Brand strategy', title: 'Your brand is more than the way it looks.', introduction: 'A useful brand gives your team a shared way to make decisions. Its value starts before a logo is drawn and continues long after the first campaign goes live.', sections: [
    ['Start with a choice.', 'Positioning means choosing who you want to serve, which problem you want to solve, and why your approach deserves attention. A clear choice helps the creative work become more specific.'],
    ['Make the idea usable.', 'A brand platform should help people write a landing page, brief a creator, answer a customer, or choose a campaign idea. If it only works in a presentation, it needs more practical detail.'],
    ['Build recognition over time.', 'Consistent language, recognizable visual cues, and a coherent experience help people connect one interaction to the next. Consistency creates room for creative variation because the core idea stays clear.'],
    ['A starting point.', 'Write down the one thing you want someone to understand after their first encounter with your brand. Then compare it with what your homepage, ads, and social content actually communicate. That gap is a useful place to start.'],
  ] },
  performance: { category: 'Performance marketing', title: 'Clicks are a start. Connection is the goal.', introduction: 'A dashboard can tell you a lot about activity. Understanding whether that activity matters requires a clear link between the campaign and the business goal.', sections: [
    ['Define the next meaningful action.', 'For one business, that might be a qualified inquiry. For another, it could be a first purchase or a repeat order. Agree on the action that matters before deciding which channel numbers deserve the most attention.'],
    ['Measure the journey.', 'Ad engagement, landing-page behavior, conversion quality, and later customer value tell different parts of the story. Consider them together so you can see where the journey is helping people and where it creates friction.'],
    ['Turn reports into decisions.', 'A useful report explains what changed, what you think caused it, and what you plan to test next. Keep the distinction between an observed result and a hypothesis clear.'],
    ['Keep the learning honest.', 'Attribution has limitations. Document measurement assumptions and compare multiple sources where practical. The purpose is better decisions, not an impressive-looking number.'],
  ] },
  content: { category: 'Social & content', title: 'Give people a reason to come back.', introduction: 'A content calendar is a useful operational tool. An audience-centered content strategy explains why anyone would care about what goes into it.', sections: [
    ['Understand the moment.', 'Look at the questions, interests, and frustrations around your audience’s daily experience. The most useful content often addresses a specific moment rather than an entire broad topic.'],
    ['Choose a repeatable promise.', 'Maybe you help people understand a complicated choice, discover a new perspective, or make a familiar task easier. A clear editorial promise gives the audience a reason to recognize your content and return to it.'],
    ['Build formats, not filler.', 'Repeatable series make content easier to create and easier to recognize. Give each series a distinct role, while keeping enough flexibility to respond to new ideas and feedback.'],
    ['Listen after publishing.', 'Questions, saves, conversations, and customer feedback can help reveal what people find useful. Use those signals to improve the next piece, rather than treating every post as an isolated event.'],
  ] },
};

export const reelScenes = [
  { kicker: 'STRATEGY', lines: ['Find your', 'direction.'], symbol: '✳', color: '#ff5b18', ink: '#171717' },
  { kicker: 'CREATIVITY', lines: ['Make a little', 'noise.'], symbol: '◉', color: '#c7bcf8', ink: '#25223e' },
  { kicker: 'CONNECTION', lines: ['Mean', 'something.'], symbol: '∞', color: '#c9ff6a', ink: '#192614' },
  { kicker: 'MOMENTUM', lines: ['Make your', 'next move.'], symbol: '↗', color: '#153dff', ink: '#ffffff' },
  { kicker: 'AIBITSPACE', lines: ['Ideas into', 'impact.'], symbol: '✳', color: '#111111', ink: '#ff5b18' },
];
