/**
 * The identity dimensions Hrishikesh defined for the site. These are stable
 * facts about how he describes himself, so they live in code rather than the CMS.
 */

export const professionalIdentity = [
  'Data and AI Analyst',
  'Business Analyst',
  'Machine Learning Practitioner',
  'LLM Systems Builder',
  'Product Builder',
  'Problem Solver',
];

export type Interest = { id: string; label: string; world: 'professional' | 'personal' };

export const interests: Interest[] = [
  { id: 'ai', label: 'Artificial intelligence', world: 'professional' },
  { id: 'ml', label: 'Machine learning', world: 'professional' },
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
  { a: 'sports', b: 'ml', note: 'Baseball becomes a dataset in the MLB prediction model: 30+ features and a backtest against the odds.', href: '/projects/mlb-bet-prediction-model' },
  { a: 'cooking', b: 'product', note: 'A recipe and a product are built the same way: try, taste, adjust, repeat.', href: '/hobbies#cooking' },
  { a: 'travel', b: 'market', note: 'Reading an unfamiliar place and reading an unfamiliar market start with the same questions.', href: '/hobbies#travel' },
  { a: 'hiking', b: 'research', note: 'Planning a route is strategy drawn on a topographic map.', href: '/hobbies#hiking' },
  { a: 'singing', b: 'music', note: 'Listening closely, then making something of his own.', href: '/hobbies#music' },
  { a: 'music', b: 'creative', note: 'Music and singing are the creative side of the same curiosity.', href: '/hobbies#music' },
  { a: 'cultures', b: 'travel', note: 'Food, music and language are the way into a new place.', href: '/hobbies#travel' },
  { a: 'learning', b: 'ai', note: 'An engineering degree, two master’s degrees, and a field that keeps moving.', href: '/journey' },
  { a: 'learning', b: 'emerging', note: 'New tools are learned by building something with them.', href: '/projects' },
  { a: 'entrepreneurship', b: 'product', note: 'RespondQik, ProcureIQ and Snout&About are products built from scratch.', href: '/projects' },
  { a: 'genai', b: 'automation', note: 'RAG pipelines cut manual RFP review by about 60%.', href: '/work#ai-path' },
  { a: 'genai', b: 'entrepreneurship', note: 'RespondQik applies language models to proposal pursuits.', href: '/projects/respondqik' },
  { a: 'bi', b: 'data', note: 'Power BI dashboards are where analysis meets the people who use it.', href: '/work' },
  { a: 'market', b: 'research', note: 'Market research, run on data and AI, is the day job.', href: '/journey' },
  { a: 'ai', b: 'genai', note: 'From a Naive Bayes classifier in 2022 to multi-agent LLM systems today.', href: '/work#ai-path' },
  { a: 'ml', b: 'data', note: 'Models are only as good as the features and the validation behind them.', href: '/projects/mlb-bet-prediction-model' },
  { a: 'creative', b: 'cooking', note: 'The kitchen is a lab with better smells.', href: '/hobbies#cooking' },
];

export type Intent = {
  id: string;
  label: string;
  path: string[];
};

/** "I'm here to..." intents and the journey each one suggests. */
export const intents: Intent[] = [
  { id: 'work', label: 'Explore your professional work', path: ['/work', '/journey', '/projects', '/contact'] },
  { id: 'projects', label: 'Discover your projects', path: ['/projects', '/work', '/contact'] },
  { id: 'resume', label: 'Review your résumé', path: ['/work/resume', '/journey', '/contact?topic=opportunity'] },
  { id: 'know', label: 'Get to know you', path: ['/about', '/journey', '/hobbies'] },
  { id: 'life', label: 'See your life outside work', path: ['/hobbies', '/about', '/now'] },
  { id: 'collaborate', label: 'Collaborate with you', path: ['/contact?topic=collaboration', '/projects', '/work'] },
];
