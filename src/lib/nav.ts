export type NavItem = { label: string; href: string; description?: string; children?: NavItem[] };

export const lifeNav: NavItem[] = [
  { label: 'Music', href: '/life/music', description: 'The Sound Room' },
  { label: 'Travel', href: '/life/travel', description: 'The World Through My Eyes' },
  { label: 'Hiking', href: '/life/hiking', description: 'Beyond the Horizon' },
  { label: 'Cooking', href: '/life/cooking', description: 'The Experimental Kitchen' },
  { label: 'Sports', href: '/life/sports', description: 'The Competitive Spirit' },
];

export const primaryNav: NavItem[] = [
  { label: 'Home', href: '/' },
  { label: 'About', href: '/about' },
  { label: 'Work', href: '/work' },
  { label: 'Innovation Lab', href: '/lab' },
  { label: 'Life', href: '/life', children: lifeNav },
  { label: 'Journal', href: '/journal' },
  { label: 'Now', href: '/now' },
  { label: 'Contact', href: '/contact' },
];

export type PaletteItem = {
  id: string;
  label: string;
  group: 'Pages' | 'Projects' | 'Journal' | 'Life' | 'Actions';
  href?: string;
  action?: 'theme' | 'ask' | 'copy-email' | 'print-resume' | 'replay-intro';
  hint?: string;
  keywords?: string;
};

export const pagePaletteItems: PaletteItem[] = [
  { id: 'p-home', label: 'Home', group: 'Pages', href: '/' },
  { id: 'p-about', label: 'About: the story behind the name', group: 'Pages', href: '/about', keywords: 'story biography timeline values' },
  { id: 'p-work', label: 'Work: Ideas into Impact', group: 'Pages', href: '/work', keywords: 'experience career education skills recruiter' },
  { id: 'p-resume', label: 'Résumé', group: 'Pages', href: '/work/resume', keywords: 'cv resume download pdf print' },
  { id: 'p-lab', label: 'Innovation Lab', group: 'Pages', href: '/lab', keywords: 'projects case studies portfolio' },
  { id: 'p-life', label: 'Life: Outside the Algorithm', group: 'Pages', href: '/life', keywords: 'hobbies personal interests' },
  { id: 'p-music', label: 'The Sound Room', group: 'Pages', href: '/life/music', keywords: 'music singing songs playlists' },
  { id: 'p-travel', label: 'The World Through My Eyes', group: 'Pages', href: '/life/travel', keywords: 'travel map countries' },
  { id: 'p-hiking', label: 'Beyond the Horizon', group: 'Pages', href: '/life/hiking', keywords: 'hiking trails mountains' },
  { id: 'p-cooking', label: 'The Experimental Kitchen', group: 'Pages', href: '/life/cooking', keywords: 'cooking recipes cocktails food' },
  { id: 'p-sports', label: 'The Competitive Spirit', group: 'Pages', href: '/life/sports', keywords: 'sports predictions analytics' },
  { id: 'p-journal', label: 'Journal: The Curious Mind', group: 'Pages', href: '/journal', keywords: 'blog articles writing' },
  { id: 'p-now', label: "What I'm Up To Now", group: 'Pages', href: '/now', keywords: 'now current status' },
  { id: 'p-data', label: 'A Life in Data', group: 'Pages', href: '/life-in-data', keywords: 'dashboard statistics numbers' },
  { id: 'p-contact', label: 'Contact', group: 'Pages', href: '/contact', keywords: 'email message hire collaborate' },
  { id: 'a-ask', label: 'Ask the AI assistant', group: 'Actions', action: 'ask', keywords: 'ai chat question assistant' },
  { id: 'a-theme', label: 'Switch between dark and light', group: 'Actions', action: 'theme', keywords: 'theme mode dark light' },
  { id: 'a-intro', label: 'Replay the introduction', group: 'Actions', action: 'replay-intro', keywords: 'intro animation' },
];
