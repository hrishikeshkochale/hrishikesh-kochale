import { AskPanel } from '@/components/ai/AskPanel';
import { CommandPalette } from '@/components/layout/CommandPalette';
import { EasterEggs } from '@/components/layout/EasterEggs';
import { Intro } from '@/components/layout/Intro';
import { NextStep } from '@/components/layout/NextStep';
import { SiteFooter } from '@/components/layout/SiteFooter';
import { SiteHeader } from '@/components/layout/SiteHeader';
import { Toaster } from '@/components/layout/Toaster';
import { getArticles, getAssistant, getDestinations, getNow, getProjects, getRecipes, getSettings, getTrails } from '@/lib/content';
import { sortKey } from '@/lib/dates';
import { formatLatLng } from '@/lib/geo';
import { pagePaletteItems, type PaletteItem } from '@/lib/nav';

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const [settings, projects, articles, recipes, trails, destinations, now, assistant] = await Promise.all([
    getSettings(),
    getProjects(),
    getArticles(),
    getRecipes(),
    getTrails(),
    getDestinations(),
    getNow(),
    getAssistant(),
  ]);

  const sections = settings.sections;
  const palette: PaletteItem[] = [
    ...pagePaletteItems.filter((p) => {
      if (p.href === '/life/music') return sections.music;
      if (p.href === '/life/travel') return sections.travel;
      if (p.href === '/life/hiking') return sections.hiking;
      if (p.href === '/life/cooking') return sections.cooking;
      if (p.href === '/life/sports') return sections.sports;
      if (p.href === '/journal') return sections.journal;
      if (p.href === '/life-in-data') return sections.lifeInData;
      if (p.action === 'ask') return sections.assistant && assistant?.enabled;
      return true;
    }),
    ...projects.map((p) => ({ id: `pr-${p.slug}`, label: p.title, group: 'Projects' as const, href: `/lab/${p.slug}`, keywords: `${p.tagline} ${p.categories.join(' ')}` })),
    ...(sections.journal ? articles.map((a) => ({ id: `ar-${a.slug}`, label: a.title, group: 'Journal' as const, href: `/journal/${a.slug}`, keywords: `${a.category} ${a.tags.join(' ')}` })) : []),
    ...(sections.cooking ? recipes.map((r) => ({ id: `re-${r.slug}`, label: r.title, group: 'Life' as const, href: `/life/cooking/${r.slug}`, hint: 'Recipe', keywords: `recipe ${r.cuisine} ${r.kind}` })) : []),
    ...(sections.hiking ? trails.map((t) => ({ id: `tr-${t.slug}`, label: t.name, group: 'Life' as const, href: `/life/hiking/${t.slug}`, hint: 'Trail', keywords: `hike trail ${t.park}` })) : []),
    ...(sections.travel
      ? destinations.filter((d) => d.kind !== 'wishlist').map((d) => ({ id: `de-${d.slug}`, label: d.place, group: 'Life' as const, href: `/life/travel/${d.slug}`, hint: 'Travel', keywords: `travel ${d.country}` }))
      : []),
  ];

  const stops = destinations
    .filter((d) => d.kind === 'home' && !d.sample && d.latitude != null && d.longitude != null)
    .sort((a, b) => (a.from ? sortKey(a.from) : 99999999) - (b.from ? sortKey(b.from) : 99999999))
    .map((d) => ({ label: d.place, coordinate: formatLatLng({ lat: d.latitude!, lng: d.longitude! }) }));

  const assistantOn = sections.assistant && assistant?.enabled;

  return (
    <>
      <SiteHeader name={settings.name} />
      <div className="intro-curtain fixed inset-0 z-[89] bg-[#0B0D10]" aria-hidden="true" />
      <Intro name={settings.name} stops={stops} />
      <main id="main" tabIndex={-1} className="outline-none">
        {children}
      </main>
      <NextStep />
      <SiteFooter
        name={settings.name}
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
