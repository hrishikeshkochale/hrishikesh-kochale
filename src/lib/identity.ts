/**
 * The identity dimensions Hrishikesh defined for the site. These are stable
 * facts about how he describes himself, so they live in code rather than the CMS.
 */

export const professionalIdentity = [
  'Market Research Analyst',
  'Data Analytics Professional',
  'AI and Machine Learning Enthusiast',
  'Business and Technology Strategist',
  'Entrepreneurial Thinker',
  'Problem Solver',
  'Innovator and Technology Builder',
];

export type Interest = { id: string; label: string; world: 'professional' | 'personal' };

export const interests: Interest[] = [
  { id: 'ai', label: 'Artificial intelligence', world: 'professional' },
  { id: 'genai', label: 'Generative AI and LLMs', world: 'professional' },
  { id: 'bi', label: 'Business intelligence', world: 'professional' },
  { id: 'data', label: 'Data science and analytics', world: 'professional' },
  { id: 'market', label: 'Market intelligence', world: 'professional' },
  { id: 'research', label: 'Research and strategy', world: 'professional' },
  { id: 'automation', label: 'Intelligent automation', world: 'professional' },
  { id: 'product', label: 'Product development', world: 'professional' },
  { id: 'entrepreneurship', label: 'Entrepreneurship', world: 'professional' },
  { id: 'emerging', label: 'Emerging technologies', world: 'professional' },
  { id: 'music', label: 'Music', world: 'personal' },
  { id: 'singing', label: 'Singing', world: 'personal' },
  { id: 'travel', label: 'Traveling', world: 'personal' },
  { id: 'hiking', label: 'Hiking', world: 'personal' },
  { id: 'cooking', label: 'Cooking', world: 'personal' },
  { id: 'sports', label: 'Sports', world: 'personal' },
  { id: 'cultures', label: 'Exploring new cultures', world: 'personal' },
  { id: 'creative', label: 'Creative experiences', world: 'personal' },
  { id: 'learning', label: 'Continuous learning', world: 'personal' },
];

export type Connection = { a: string; b: string; note: string; href?: string };

/** How the two worlds feed each other. Shown in the interest constellation. */
export const connections: Connection[] = [
  { a: 'sports', b: 'data', note: 'Sport becomes a dataset in the MLB Prediction and Analytics project and the prediction ledger.', href: '/life/sports' },
  { a: 'cooking', b: 'product', note: 'A recipe and a product are both built the same way: try, taste, adjust, repeat.', href: '/life/cooking' },
  { a: 'travel', b: 'market', note: 'Reading an unfamiliar place and reading an unfamiliar market start with the same questions.', href: '/life/travel' },
  { a: 'hiking', b: 'research', note: 'Planning a route is strategy drawn on a topographic map.', href: '/life/hiking' },
  { a: 'singing', b: 'music', note: 'Listening closely, then making something of his own.', href: '/life/music' },
  { a: 'music', b: 'creative', note: 'The Sound Room collects the records and recordings that shaped him.', href: '/life/music' },
  { a: 'cultures', b: 'travel', note: 'Food, music and language are the way into a new place.', href: '/life/travel' },
  { a: 'learning', b: 'ai', note: 'An engineering degree, two master’s degrees, and the field keeps moving.', href: '/about' },
  { a: 'learning', b: 'emerging', note: 'New tools are learned by building something with them.', href: '/lab' },
  { a: 'entrepreneurship', b: 'product', note: 'RespondQik is a product built to be sold to many firms.', href: '/lab/respondqik' },
  { a: 'genai', b: 'automation', note: 'Generative AI turns long manual workflows, such as proposals, into assisted ones.', href: '/lab' },
  { a: 'genai', b: 'entrepreneurship', note: 'RespondQik applies language models to proposal pursuits.', href: '/lab/respondqik' },
  { a: 'bi', b: 'data', note: 'Power BI dashboards are where analysis meets the people who use it.', href: '/work' },
  { a: 'market', b: 'research', note: 'Market research for government technology is the day job.', href: '/work' },
  { a: 'ai', b: 'genai', note: 'From machine learning to language models.', href: '/lab' },
  { a: 'creative', b: 'cooking', note: 'The kitchen is a lab with better smells.', href: '/life/cooking' },
];

export type Intent = {
  id: string;
  label: string;
  path: string[];
};

/** "I'm here to..." intents and the journey each one suggests. */
export const intents: Intent[] = [
  { id: 'work', label: 'Explore your professional work', path: ['/work', '/work/resume', '/lab', '/contact'] },
  { id: 'projects', label: 'Discover your projects', path: ['/lab', '/journal', '/contact'] },
  { id: 'know', label: 'Get to know you', path: ['/about', '/life', '/now'] },
  { id: 'adventures', label: 'Explore your adventures', path: ['/life', '/life/travel', '/life/hiking', '/life-in-data'] },
  { id: 'thoughts', label: 'Read your thoughts', path: ['/journal', '/now', '/about'] },
  { id: 'collaborate', label: 'Collaborate with you', path: ['/contact?topic=collaboration', '/lab', '/work'] },
];
