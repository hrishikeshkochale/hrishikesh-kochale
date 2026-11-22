export type NavItem = { label: string; href: string; description?: string };

export const primaryNav: NavItem[] = [
  { label: 'Home', href: '/' },
  { label: 'About', href: '/about' },
  { label: 'Journey', href: '/journey' },
  { label: 'Expertise', href: '/work' },
  { label: 'Projects', href: '/projects' },
  { label: 'Hobbies', href: '/hobbies' },
  { label: 'Journal', href: '/journal' },
  { label: 'Contact', href: '/contact' },
];

/** Hides links to sections that are switched off in Site settings. */
export function visibleNav(items: NavItem[], sections: { journal?: boolean }): NavItem[] {
  return items.filter((i) => (i.href === '/journal' ? Boolean(sections.journal) : true));
}

export type PaletteItem = {
  id: string;
  label: string;
  group: 'Pages' | 'Projects' | 'Journal' | 'Actions';
  href?: string;
  action?: 'theme' | 'ask' | 'copy-email' | 'print-resume' | 'replay-intro';
  hint?: string;
  keywords?: string;
};

export const pagePaletteItems: PaletteItem[] = [
  { id: 'p-home', label: 'Home', group: 'Pages', href: '/' },
  { id: 'p-about', label: 'About: the story behind the name', group: 'Pages', href: '/about', keywords: 'story biography values' },
  { id: 'p-journey', label: 'Journey: education and career timeline', group: 'Pages', href: '/journey', keywords: 'timeline education career degrees gpa experience history' },
  { id: 'p-work', label: 'Expertise: skills, AI and leadership', group: 'Pages', href: '/work', keywords: 'skills capabilities sql python power bi machine learning llm rag recruiter' },
  { id: 'p-resume', label: 'Résumé', group: 'Pages', href: '/work/resume', keywords: 'cv resume print pdf' },
  { id: 'p-projects', label: 'Projects', group: 'Pages', href: '/projects', keywords: 'portfolio case studies respondqik procureiq snout about mlb' },
  { id: 'p-hobbies', label: 'Hobbies', group: 'Pages', href: '/hobbies', keywords: 'music singing travel hiking cooking sports personal life' },
  { id: 'p-journal', label: 'Journal', group: 'Pages', href: '/journal', keywords: 'blog articles writing' },
  { id: 'p-now', label: "What I'm up to now", group: 'Pages', href: '/now', keywords: 'now current status building learning' },
  { id: 'p-contact', label: 'Contact', group: 'Pages', href: '/contact', keywords: 'email message hire collaborate' },
  { id: 'a-ask', label: 'Ask the AI assistant', group: 'Actions', action: 'ask', keywords: 'ai chat question assistant' },
  { id: 'a-theme', label: 'Switch between dark and light', group: 'Actions', action: 'theme', keywords: 'theme mode dark light' },
  { id: 'a-intro', label: 'Replay the introduction', group: 'Actions', action: 'replay-intro', keywords: 'intro animation' },
];
