import Link from 'next/link';
import { Hero } from '@/components/home/Hero';
import { IdentityWords, type IdentityWord } from '@/components/home/IdentityWords';
import { IntentChooser } from '@/components/home/IntentChooser';
import { NowSnapshot } from '@/components/home/NowSnapshot';
import { TwoWorlds } from '@/components/home/TwoWorlds';
import { JourneyLanes } from '@/components/journey/JourneyLanes';
import { ProjectRow } from '@/components/projects/ProjectRow';
import { Contours } from '@/components/ui/Contours';
import { JsonLd } from '@/components/ui/JsonLd';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { AiPath } from '@/components/work/AiPath';
import { aiPath } from '@/lib/ai-path';
import { getEducation, getExperience, getNow, getProjects, getSettings, getSkills } from '@/lib/content';
import { yearOf } from '@/lib/dates';
import { interests, intents } from '@/lib/identity';
import { laneSpans, shortOrganization, shortRole } from '@/lib/journey';
import { personJsonLd } from '@/lib/seo';

export default async function HomePage() {
  const [settings, experience, education, skills, projects, now] = await Promise.all([
    getSettings(),
    getExperience(),
    getEducation(),
    getSkills(),
    getProjects(),
    getNow(),
  ]);

  const current = experience.find((e) => !e.end && !e.sample);
  const capabilityCount = skills.reduce((n, d) => n + d.skills.length, 0);
  const masters = education.filter((e) => /^(Executive )?Master/.test(e.degree)).length;
  const personal = interests.filter((i) => i.world === 'personal');

  const words: IdentityWord[] = [
    { word: 'Analyst.', gloss: 'SQL, Python and Power BI, turning raw data into decisions people act on.', world: 'professional', href: '/work' },
    { word: 'Builder.', gloss: 'RAG pipelines, multi-agent systems, and products of my own: RespondQik, ProcureIQ and Snout&About.', world: 'professional', href: '/projects' },
    { word: 'Leader.', gloss: 'Steps up when the work needs an owner, from client demos to pursuits worth $40M+.', world: 'professional', href: '/work#lead' },
    { word: 'Explorer.', gloss: 'Trails, cities, cultures and unfamiliar places.', world: 'person', href: '/hobbies#travel' },
    { word: 'Creator.', gloss: 'Songs, recipes and things made from scratch.', world: 'person', href: '/hobbies' },
    { word: 'Human.', gloss: '', world: 'both' },
  ];

  const featured = projects.filter((p) => p.featured).slice(0, 4);

  return (
    <>
      <JsonLd
        data={personJsonLd({
          name: settings.name,
          description: settings.roleLine,
          jobTitle: current ? shortRole(current.role) : undefined,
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
        caption={current ? { left: `${shortRole(current.role)}, ${shortOrganization(current.organization)}`, right: `since ${yearOf(current.start)}` } : null}
        journey={<JourneyLanes spans={laneSpans(education, experience)} now={new Date()} compact />}
      />

      {featured.length ? (
        <section aria-labelledby="work-title" className="section border-t border-line">
          <div className="wrap">
            <div className="grid-12 mb-6 gap-y-4">
              <h2 id="work-title" className="h2 col-span-12 md:col-span-8">
                Selected projects
              </h2>
              <p className="meta col-span-12 self-end text-[0.9375rem] md:col-span-4 md:text-right">
                <Link href="/projects" className="link">
                  All {projects.length} projects
                </Link>
              </p>
            </div>
            <ul className="border-t border-line">
              {featured.map((p) => (
                <ProjectRow key={p.slug} project={p} />
              ))}
            </ul>
          </div>
        </section>
      ) : null}

      <section aria-labelledby="ai-title" className="section border-t border-line">
        <div className="wrap">
          <SectionHeading
            id="ai-title"
            title="How the AI work grew"
            note="From a Naive Bayes classifier to language models in production, one step at a time."
          />
          <AiPath steps={aiPath} />
        </div>
      </section>

      <IdentityWords words={words} narrative={settings.narrative} />

      <TwoWorlds
        professional={{
          title: 'The Professional',
          items: ['SQL, Python and Power BI', 'Machine learning and forecasting', 'LLMs, RAG and multi-agent systems', 'Leading pursuits, clients and demos'],
          stats: [
            { value: String(masters), label: "Master's degrees" },
            { value: String(projects.length), label: 'Projects' },
            { value: String(capabilityCount), label: 'Skills mapped' },
          ],
          href: '/work',
          cta: 'See the expertise',
        }}
        person={{
          title: 'The Person',
          items: personal.slice(0, 6).map((i) => i.label),
          stats: [{ value: String(personal.length), label: 'Interests' }],
          href: '/hobbies',
          cta: 'Meet the person',
        }}
        contours={<Contours seed="two-worlds" className="h-full w-full" levels={22} width={900} height={520} peak={{ x: 0.75, y: 0.4, strength: 0.45 }} />}
      />

      {now ? (
        <NowSnapshot
          updatedOn={now.updatedOn}
          reflection={now.reflection}
          reflectionDate={now.reflectionDate}
          groups={[
            { label: 'Building', items: now.building },
            { label: 'Learning', items: now.learning },
            { label: 'Interested in', items: now.professionalInterests },
          ]}
        />
      ) : null}

      <IntentChooser intents={intents} />
    </>
  );
}
