import type { Metadata } from 'next';
import { TrailList, TrailStats, DifficultyMark } from '@/components/life/TrailList';
import { UnitsProvider, Distance, Elevation } from '@/components/life/units';
import { Contours } from '@/components/ui/Contours';
import { EmptyState } from '@/components/ui/EmptyState';
import { JsonLd } from '@/components/ui/JsonLd';
import { PageHeader } from '@/components/ui/PageHeader';
import { SampleBadge } from '@/components/ui/SampleBadge';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { getTrails } from '@/lib/content';
import { requireSection } from '@/lib/sections';
import { breadcrumbJsonLd, pageMetadata } from '@/lib/seo';
import { hikingStats } from '@/lib/stats';

export const metadata: Metadata = pageMetadata({
  title: 'Hiking: Beyond the Horizon',
  description: 'Trails, mountains and national parks: hiking journals with distances, elevation profiles and future goals.',
  path: '/life/hiking',
});

export default async function HikingPage() {
  await requireSection('hiking');
  const trails = await getTrails();
  const stats = hikingStats(trails);
  const done = trails.filter((t) => !t.goal);
  const goals = trails.filter((t) => t.goal);

  return (
    <UnitsProvider>
      <JsonLd
        data={breadcrumbJsonLd([
          { name: 'Home', path: '/' },
          { name: 'Life', path: '/life' },
          { name: 'Hiking', path: '/life/hiking' },
        ])}
      />
      <PageHeader
        world="person"
        title="Beyond the Horizon."
        lede="Trails walked, the climb on each one, and the routes still waiting. Upload a GPX track and the numbers draw themselves."
        art={<Contours seed="hiking-header" width={1200} height={500} className="absolute inset-0 h-full w-full text-gold opacity-[0.14]" levels={26} peak={{ x: 0.78, y: 0.35, strength: 0.6 }} drift />}
      />

      <section aria-labelledby="hike-stats" className="section pt-14" data-world="person">
        <div className="wrap">
          <h2 id="hike-stats" className="sr-only">
            Hiking statistics
          </h2>
          <TrailStats
            completed={stats.completed.value}
            distance={stats.distanceKm.value}
            gain={stats.gainM.value}
            highest={stats.highestM.value}
            sample={stats.completed.includesSamples}
          />
        </div>
      </section>

      <section aria-labelledby="trails" className="section border-t border-line" data-world="person">
        <div className="wrap">
          <SectionHeading id="trails" title="Trail journal" italic note="Each trail opens to its full elevation profile, route and notes." />
          {done.length ? (
            <TrailList
              trails={done.map((t) => ({
                slug: t.slug,
                name: t.name,
                park: t.park,
                region: t.region,
                date: t.date,
                difficulty: t.difficulty,
                distance: t.distance,
                gain: t.gain,
                maxEle: t.maxEle,
                elevations: t.elevations,
                sample: t.sample,
              }))}
            />
          ) : (
            <EmptyState title="No trails yet">Add a trail in the admin, ideally with a GPX file.</EmptyState>
          )}
        </div>
      </section>

      {goals.length ? (
        <section aria-labelledby="goals" className="section border-t border-line" data-world="person">
          <div className="wrap grid-12 gap-y-10">
            <h2 id="goals" className="h2 person col-span-12 lg:col-span-4">
              Future hiking goals
            </h2>
            <ul className="col-span-12 lg:col-span-8">
              {goals.map((g) => (
                <li key={g.slug} className="grid-12 items-baseline gap-y-2 border-b border-line py-6">
                  <p className="col-span-12 font-serif text-[clamp(1.5rem,3vw,2.25rem)] font-light md:col-span-6">
                    {g.name} <SampleBadge show={g.sample} />
                  </p>
                  <p className="meta col-span-12 md:col-span-3">{g.park}</p>
                  <div className="col-span-12 flex flex-wrap items-center gap-4 text-[0.9375rem] md:col-span-3 md:justify-end">
                    <DifficultyMark value={g.difficulty} />
                    <span className="mono">
                      <Distance km={g.distance} digits={0} />
                    </span>
                    <span className="mono">
                      <Elevation m={g.gain} />
                    </span>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </section>
      ) : null}
    </UnitsProvider>
  );
}
