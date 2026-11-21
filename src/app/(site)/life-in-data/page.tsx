import type { Metadata } from 'next';
import Link from 'next/link';
import { Stat } from '@/components/data/Stat';
import { YearDots } from '@/components/data/YearDots';
import { CATEGORY_LABELS } from '@/components/lab/ProjectRow';
import { BaseMap } from '@/components/life/BaseMap';
import { JsonLd } from '@/components/ui/JsonLd';
import { PageHeader } from '@/components/ui/PageHeader';
import { SectionHeading } from '@/components/ui/SectionHeading';
import {
  getAchievements,
  getBooks,
  getDestinations,
  getEducation,
  getExperience,
  getGoals,
  getMoments,
  getProjects,
  getRecipes,
  getSkills,
  getTrails,
} from '@/lib/content';
import { kmToMiles } from '@/lib/geo';
import { requireSection } from '@/lib/sections';
import { breadcrumbJsonLd, pageMetadata } from '@/lib/seo';
import { countDerived, hikingStats, travelStats } from '@/lib/stats';
import { buildTimeline } from '@/lib/timeline';
import { MAP_HEIGHT, MAP_WIDTH, project, visitedCountries } from '@/lib/world';

export const metadata: Metadata = pageMetadata({
  title: 'A Life in Data',
  description: 'The personal and professional life of Hrishikesh Kochale in numbers, each one calculated from recorded entries.',
  path: '/life-in-data',
});

function Bars({ rows, color }: { rows: { label: string; value: number }[]; color: string }) {
  const max = Math.max(1, ...rows.map((r) => r.value));
  return (
    <ul className="space-y-3">
      {rows.map((r) => (
        <li key={r.label} className="grid grid-cols-[minmax(0,11rem)_1fr_2.5rem] items-center gap-4 text-[0.9375rem]">
          <span className="truncate text-muted">{r.label}</span>
          <span className="relative block h-2 bg-[var(--line)]" aria-hidden="true">
            <span className="absolute inset-y-0 left-0" style={{ width: `${(r.value / max) * 100}%`, background: color }} />
          </span>
          <span className="mono text-right">{r.value}</span>
        </li>
      ))}
    </ul>
  );
}

export default async function LifeInDataPage() {
  await requireSection('lifeInData');
  const [destinations, trails, projects, skills, books, recipes, achievements, goals, education, experience, moments] = await Promise.all([
    getDestinations(),
    getTrails(),
    getProjects(),
    getSkills(),
    getBooks(),
    getRecipes(),
    getAchievements(),
    getGoals(),
    getEducation(),
    getExperience(),
    getMoments(),
  ]);

  const travel = travelStats(destinations);
  const hiking = hikingStats(trails);
  const technologies = new Set([...skills.flatMap((d) => d.skills.map((s) => s.name.toLowerCase())), ...projects.flatMap((p) => p.stack.map((s) => s.toLowerCase()))]);
  const finished = books.filter((b) => b.state === 'finished');
  const learningGoals = goals.filter((g) => g.area === 'learning');
  const achievedLearning = learningGoals.filter((g) => g.achieved);
  const events = buildTimeline({ education, experience, achievements, moments, destinations, projects });
  const visited = visitedCountries(travel.countryNames);
  const pins = destinations
    .filter((d) => d.kind !== 'wishlist' && d.latitude != null && d.longitude != null)
    .map((d) => ({ slug: d.slug, xy: project(d.longitude!, d.latitude!), kind: d.kind }))
    .filter((p) => p.xy);

  const categoryRows = Object.entries(CATEGORY_LABELS)
    .map(([value, label]) => ({ label, value: projects.filter((p) => (p.categories as readonly string[]).includes(value)).length }))
    .filter((r) => r.value > 0);
  const domainRows = skills.map((d) => ({ label: d.domain, value: d.skills.length }));

  return (
    <>
      <JsonLd data={breadcrumbJsonLd([{ name: 'Home', path: '/' }, { name: 'A Life in Data', path: '/life-in-data' }])} />
      <PageHeader
        title={
          <>
            A Life in <span className="person">Data.</span>
          </>
        }
        lede="Both worlds, counted. Every number on this page is calculated from the entries on the site; none is typed in by hand."
        aside={<p className="meta text-[0.9375rem]">Numbers marked with sample entries change once the samples are replaced or switched off in Site settings.</p>}
      />

      <section aria-labelledby="ledger" className="section pt-14">
        <div className="wrap">
          <h2 id="ledger" className="sr-only">
            The ledger
          </h2>
          <dl className="grid gap-x-[var(--gutter)] gap-y-12 sm:grid-cols-2 lg:grid-cols-5">
            <Stat label="Countries visited" value={travel.countries.value} sample={travel.countries.includesSamples} />
            <Stat label="Cities and places" value={travel.places.value} sample={travel.places.includesSamples} />
            <Stat label="Trails completed" value={hiking.completed.value} sample={hiking.completed.includesSamples} />
            <Stat
              label="Distance hiked"
              value={Math.round(kmToMiles(hiking.distanceKm.value)).toLocaleString('en-US')}
              unit="mi"
              sample={hiking.distanceKm.includesSamples}
            />
            <Stat label="Projects built" value={projects.length} sample={countDerived(projects).includesSamples} />
            <Stat label="Technologies explored" value={technologies.size} note="Skills and project stacks, without duplicates." />
            <Stat label="Books finished" value={finished.length} sample={countDerived(finished).includesSamples} />
            <Stat label="Recipes created" value={recipes.length} sample={countDerived(recipes).includesSamples} />
            <Stat label="Professional milestones" value={achievements.length} sample={countDerived(achievements).includesSamples} />
            <Stat
              label="Learning goals achieved"
              value={`${achievedLearning.length} of ${learningGoals.length}`}
              sample={countDerived(learningGoals).includesSamples}
            />
          </dl>
        </div>
      </section>

      <section aria-labelledby="years" className="section border-t border-line">
        <div className="wrap">
          <SectionHeading id="years" title="Year by year" note={<Link href="/about#timeline" className="link">Read the full timeline</Link>} />
          <YearDots events={events} />
        </div>
      </section>

      <section aria-labelledby="where" className="section border-t border-line" data-world="person">
        <div className="wrap grid-12 gap-y-10">
          <div className="col-span-12 lg:col-span-4">
            <h2 id="where" className="h2 person">
              Where life has happened
            </h2>
            <p className="mt-5 text-muted">
              {travel.countryNames.length ? travel.countryNames.join(', ') : 'No countries recorded yet.'}
            </p>
            <Link href="/life/travel" className="btn mt-8">
              Open the travel map
            </Link>
          </div>
          <div className="relative col-span-12 lg:col-span-8">
            <BaseMap width={MAP_WIDTH} height={MAP_HEIGHT} label="Countries visited" visited={visited} />
            <svg viewBox={`0 0 ${MAP_WIDTH} ${MAP_HEIGHT}`} className="absolute inset-0 h-full w-full" aria-hidden="true">
              {pins.map((p) => (
                <circle key={p.slug} cx={p.xy![0]} cy={p.xy![1]} r={p.kind === 'home' ? 5 : 3.5} fill="var(--gold)" />
              ))}
            </svg>
          </div>
        </div>
      </section>

      <section aria-labelledby="making" className="section border-t border-line" data-world="professional">
        <div className="wrap grid gap-x-[var(--gutter)] gap-y-16 lg:grid-cols-2">
          <div>
            <h2 id="making" className="h3">
              Projects by category
            </h2>
            <p className="meta mb-6 mt-2">A project can sit in more than one category.</p>
            <Bars rows={categoryRows} color="var(--blue)" />
          </div>
          <div>
            <h2 className="h3">Capabilities by domain</h2>
            <p className="meta mb-6 mt-2">From the capability map on the Work page.</p>
            <Bars rows={domainRows} color="var(--fg)" />
          </div>
        </div>
      </section>
    </>
  );
}
