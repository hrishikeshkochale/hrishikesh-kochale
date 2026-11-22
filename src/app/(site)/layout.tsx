import { AskPanel } from '@/components/ai/AskPanel';
import { CommandPalette } from '@/components/layout/CommandPalette';
import { EasterEggs } from '@/components/layout/EasterEggs';
import { Intro } from '@/components/layout/Intro';
import { NextStep } from '@/components/layout/NextStep';
import { SiteFooter } from '@/components/layout/SiteFooter';
import { SiteHeader } from '@/components/layout/SiteHeader';
import { Toaster } from '@/components/layout/Toaster';
import { getArticles, getAssistant, getEducation, getNow, getProjects, getSettings } from '@/lib/content';
import { sortKey, yearOf } from '@/lib/dates';
import { shortDegree } from '@/lib/journey';
import { pagePaletteItems, primaryNav, visibleNav, type PaletteItem } from '@/lib/nav';

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const [settings, projects, articles, education, now, assistant] = await Promise.all([
    getSettings(),
    getProjects(),
    getArticles(),
    getEducation(),
    getNow(),
    getAssistant(),
  ]);

  const sections = settings.sections;
  const assistantOn = sections.assistant && assistant?.enabled;
  const palette: PaletteItem[] = [
    ...pagePaletteItems.filter((p) => {
      if (p.href === '/journal') return sections.journal;
      if (p.action === 'ask') return assistantOn;
      return true;
    }),
    ...projects.map((p) => ({ id: `pr-${p.slug}`, label: p.title, group: 'Projects' as const, href: `/projects/${p.slug}`, keywords: `${p.tagline} ${p.categories.join(' ')} ${p.stack.join(' ')}` })),
    ...(sections.journal ? articles.map((a) => ({ id: `ar-${a.slug}`, label: a.title, group: 'Journal' as const, href: `/journal/${a.slug}`, keywords: `${a.category} ${a.tags.join(' ')}` })) : []),
  ];

  // The intro tells the journey as degrees earned, oldest first.
  const milestones = [...education]
    .filter((e) => !e.sample && e.end)
    .sort((a, b) => sortKey(a.end) - sortKey(b.end))
    .map((e) => ({ label: shortDegree(e.degree), coordinate: String(yearOf(e.end) ?? '') }));

  return (
    <>
      <SiteHeader name={settings.name} nav={visibleNav(primaryNav, sections)} />
      <div className="intro-curtain fixed inset-0 z-[89] bg-[#0A1324]" aria-hidden="true" />
      <Intro name={settings.name} stops={milestones} />
      <main id="main" tabIndex={-1} className="outline-none">
        {children}
      </main>
      <NextStep />
      <SiteFooter
        name={settings.name}
        nav={visibleNav(primaryNav, sections)}
        email={settings.email}
        linkedin={settings.linkedin}
        github={settings.github}
        socials={settings.socials}
        nowUpdated={now?.updatedOn}
      />
      <CommandPalette items={palette} email={settings.email} />
      {assistantOn ? <AskPanel name={settings.name} suggestions={(assistant?.suggestedQuestions ?? []).filter(Boolean)} /> : null}
      <Toaster />
      <EasterEggs />
      <div className="grain" aria-hidden="true" />
    </>
  );
}
