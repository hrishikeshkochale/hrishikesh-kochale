import Link from 'next/link';
import { Constellation } from '@/components/home/Constellation';
import { Hero } from '@/components/home/Hero';
import { IdentityWords, type IdentityWord } from '@/components/home/IdentityWords';
import { IntentChooser } from '@/components/home/IntentChooser';
import { LifeSpreads, type Spread } from '@/components/home/LifeSpreads';
import { NowSnapshot } from '@/components/home/NowSnapshot';
import { TwoWorlds } from '@/components/home/TwoWorlds';
import { ProjectRow } from '@/components/lab/ProjectRow';
import { Contours } from '@/components/ui/Contours';
import { JsonLd } from '@/components/ui/JsonLd';
import {
  getDestinations,
  getEducation,
  getExperience,
  getNow,
  getProjects,
  getRecipes,
  getSettings,
  getSkills,
  getTrails,
} from '@/lib/content';
import { sortKey } from '@/lib/dates';
import { formatLatLng } from '@/lib/geo';
import { connections, interests, intents } from '@/lib/identity';
import { personJsonLd } from '@/lib/seo';

export default async function HomePage() {
  const [settings, experience, education, skills, projects, destinations, trails, recipes, now] = await Promise.all([
    getSettings(),
    getExperience(),
    getEducation(),
    getSkills(),
    getProjects(),
    getDestinations(),
    getTrails(),
    getRecipes(),
    getNow(),
  ]);

  const homes = destinations
    .filter((d) => d.kind === 'home' && !d.sample)
    .sort((a, b) => (a.from ? sortKey(a.from) : 99999999) - (b.from ? sortKey(b.from) : 99999999));
  const stops = homes.map((d) => ({ label: d.place, coordinate: formatLatLng({ lat: d.latitude!, lng: d.longitude! }) }));
  const current = experience.find((e) => !e.end && !e.sample);
  const capabilityCount = skills.reduce((n, d) => n + d.skills.length, 0);
  const countriesLived = new Set(homes.map((h) => h.country)).size;

  const words: IdentityWord[] = [
    { word: 'Analyst.', gloss: current ? `${current.role}, reading markets for government technology.` : 'Reading markets and data.', world: 'professional', href: '/work' },
    { word: 'Builder.', gloss: 'RespondQik and the other experiments in the Innovation Lab.', world: 'professional', href: '/lab' },
    { word: 'Thinker.', gloss: 'Ideas worked out in public, in The Curious Mind.', world: 'both', href: '/journal' },
    { word: 'Explorer.', gloss: 'Trails, cities and unfamiliar places.', world: 'person', href: '/life/travel' },
    { word: 'Creator.', gloss: 'Songs, recipes and things made from scratch.', world: 'person', href: '/life' },
    { word: 'Human.', gloss: '', world: 'both' },
  ];

  const featured = projects.filter((p) => p.featured).slice(0, 4);
  const lead = destinations.find((d) => d.kind === 'journey' && d.favorite) ?? destinations.find((d) => d.kind === 'journey');
  const trail = trails.find((t) => !t.goal);
  const recipe = recipes.find((r) => r.signature) ?? recipes[0];

  const leadSpread: Spread | undefined = lead
    ? { href: `/life/travel/${lead.slug}`, kicker: 'Travel', title: lead.headline || lead.place, dek: lead.dek, image: lead.cover, seed: lead.slug, sample: lead.sample }
    : undefined;
  const supporting: Spread[] = [
    trail ? { href: `/life/hiking/${trail.slug}`, kicker: 'Hiking', title: trail.name, image: trail.cover, seed: trail.slug, sample: trail.sample } : null,
    recipe ? { href: `/life/cooking/${recipe.slug}`, kicker: 'Cooking', title: recipe.title, image: recipe.photo, seed: recipe.slug, sample: recipe.sample } : null,
  ].filter(Boolean) as Spread[];

  return (
    <>
      <JsonLd
        data={personJsonLd({
          name: settings.name,
          description: settings.roleLine,
          jobTitle: current?.role,
          worksFor: current?.organization,
          alumniOf: education.filter((e) => !e.sample).map((e) => e.institution),
          sameAs: [settings.linkedin, settings.github, ...settings.socials.map((s) => s.url)].filter(Boolean) as string[],
          image: settings.portrait,
          knowsAbout: interests.filter((i) => i.world === 'professional').map((i) => i.label),
        })}
      />
      <Hero
        name={settings.name}
        headlineProfessional={settings.headlineProfessional}
        headlinePersonal={settings.headlinePersonal}
        statement={settings.statement}
        portrait={settings.portrait}
        portraitAlt={settings.portraitAlt}
        stops={stops}
        location={settings.location}
      />

      <IdentityWords words={words} narrative={settings.narrative} />

      <TwoWorlds
        professional={{
          title: 'The Professional',
          items: ['Market research and intelligence', 'Data analytics and business intelligence', 'AI, machine learning and LLMs', 'Business and technology strategy'],
          stats: [
            { value: String(education.length), label: 'Degrees' },
            { value: String(projects.length), label: 'Projects' },
            { value: String(capabilityCount), label: 'Capabilities' },
          ],
          href: '/work',
          cta: 'Enter the professional world',
        }}
        person={{
          title: 'The Person',
          items: interests.filter((i) => i.world === 'personal').slice(0, 6).map((i) => i.label),
          stats: [
            { value: String(homes.length), label: 'Places called home' },
            { value: String(countriesLived), label: 'Countries lived in' },
          ],
          href: '/life',
          cta: 'Meet the person',
        }}
        contours={<Contours seed="two-worlds" className="h-full w-full" levels={22} width={900} height={520} peak={{ x: 0.75, y: 0.4, strength: 0.45 }} />}
      />

      <Constellation interests={interests} connections={connections} />

      {featured.length ? (
        <section aria-labelledby="work-title" className="section border-t border-line">
          <div className="wrap">
            <div className="grid-12 mb-6 gap-y-4">
              <h2 id="work-title" className="h2 col-span-12 md:col-span-8">
                Selected work
              </h2>
              <p className="meta col-span-12 self-end text-[0.9375rem] md:col-span-4 md:text-right">
                <Link href="/lab" className="link">
                  Every project in the Innovation Lab
                </Link>
              </p>
            </div>
            <ul className="border-t border-line">
              {featured.map((p) => (
                <ProjectRow
                  key={p.slug}
                  project={{ ...p, hasCaseStudy: Boolean(p.overview) }}
                />
              ))}
            </ul>
          </div>
        </section>
      ) : null}

      {settings.sections.travel || settings.sections.hiking || settings.sections.cooking ? (
        <LifeSpreads lead={leadSpread} supporting={supporting} />
      ) : null}

      {now ? (
        <NowSnapshot
          updatedOn={now.updatedOn}
          reflection={now.reflection}
          reflectionDate={now.reflectionDate}
          groups={[
            { label: 'Building', items: now.building },
            { label: 'Learning', items: now.learning },
            { label: 'Reading', items: now.reading },
            { label: 'Listening to', items: now.listening },
          ]}
        />
      ) : null}

      <IntentChooser intents={intents} />
    </>
  );
}
