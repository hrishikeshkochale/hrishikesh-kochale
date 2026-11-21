import type { Metadata } from 'next';
import Link from 'next/link';
import { Stat } from '@/components/data/Stat';
import { BaseMap } from '@/components/life/BaseMap';
import { WorldMap, type Pin } from '@/components/life/WorldMap';
import { Art } from '@/components/ui/Art';
import { EmptyState } from '@/components/ui/EmptyState';
import { JsonLd } from '@/components/ui/JsonLd';
import { PageHeader } from '@/components/ui/PageHeader';
import { SampleBadge } from '@/components/ui/SampleBadge';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { getDestinations } from '@/lib/content';
import { formatRange } from '@/lib/dates';
import { kmToMiles } from '@/lib/geo';
import { requireSection } from '@/lib/sections';
import { breadcrumbJsonLd, pageMetadata } from '@/lib/seo';
import { travelStats } from '@/lib/stats';
import { MAP_HEIGHT, MAP_WIDTH, project, visitedCountries } from '@/lib/world';

export const metadata: Metadata = pageMetadata({
  title: 'Travel: The World Through My Eyes',
  description: 'An interactive travel journal: places Hrishikesh Kochale has lived and travelled, stories, cultural notes and a bucket list.',
  path: '/life/travel',
});

export default async function TravelPage() {
  await requireSection('travel');
  const destinations = await getDestinations();
  const stats = travelStats(destinations);
  const visited = visitedCountries(stats.countryNames);

  const pins: Pin[] = destinations
    .filter((d) => d.latitude != null && d.longitude != null)
    .map((d): Pin | null => {
      const xy = project(d.longitude!, d.latitude!);
      return xy
        ? {
            slug: d.slug,
            place: d.place,
            country: d.country,
            kind: d.kind,
            x: xy[0],
            y: xy[1],
            when: d.kind === 'wishlist' ? 'Someday' : !d.from ? 'Today' : d.kind === 'journey' ? formatRange(d.from, d.to || d.from) : formatRange(d.from, d.to, 'today'),
            headline: d.headline,
            dek: d.dek,
            sample: d.sample,
            photos: d.photos.length,
            hasStory: d.storyText.trim().length > 0,
          }
        : null;
    })
    .filter((p): p is Pin => p !== null);

  const stories = destinations.filter((d) => d.kind === 'journey' && d.storyText.trim());
  const favorites = destinations.filter((d) => d.favorite);
  const wishlist = destinations.filter((d) => d.kind === 'wishlist');
  const recommendations = destinations.flatMap((d) => d.recommendations.map((r) => ({ ...r, place: d.place, slug: d.slug, sample: d.sample })));

  return (
    <>
      <JsonLd
        data={breadcrumbJsonLd([
          { name: 'Home', path: '/' },
          { name: 'Life', path: '/life' },
          { name: 'Travel', path: '/life/travel' },
        ])}
      />
      <PageHeader
        world="person"
        title="The World Through My Eyes."
        lede="Places that have been home, journeys since, and the ones still on the list. Choose a point on the map to open its story."
      />

      <section aria-labelledby="map-title" className="section pt-12" data-world="person">
        <div className="wrap">
          <h2 id="map-title" className="sr-only">
            Travel map
          </h2>
          {pins.length ? (
            <WorldMap
              width={MAP_WIDTH}
              height={MAP_HEIGHT}
              pins={pins}
              base={
                <BaseMap
                  width={MAP_WIDTH}
                  height={MAP_HEIGHT}
                  label={`World map. Countries visited: ${stats.countryNames.join(', ') || 'none recorded yet'}.`}
                  visited={visited}
                />
              }
            />
          ) : (
            <EmptyState title="No destinations yet">Add a destination in the admin and it appears on the map.</EmptyState>
          )}
        </div>
      </section>

      <section aria-labelledby="numbers-title" className="section border-t border-line" data-world="person">
        <div className="wrap">
          <SectionHeading id="numbers-title" title="By the numbers" italic note="Calculated from the recorded destinations. Nothing is entered by hand." />
          <dl className="grid gap-x-[var(--gutter)] gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
            <Stat label="Countries visited" value={stats.countries.value} sample={stats.countries.includesSamples} />
            <Stat label="Places recorded" value={stats.places.value} sample={stats.places.includesSamples} />
            <Stat label="Places called home" value={stats.homes.value} sample={stats.homes.includesSamples} />
            <Stat
              label="Furthest journey from home"
              value={stats.furthest.value ? Math.round(kmToMiles(stats.furthest.value.km)).toLocaleString('en-US') : '0'}
              unit={stats.furthest.value ? 'mi' : undefined}
              note={stats.furthest.value ? `${stats.furthest.value.place}, ${Math.round(stats.furthest.value.km).toLocaleString('en-US')} km as the crow flies.` : 'No journeys recorded yet.'}
              sample={stats.furthest.includesSamples}
            />
          </dl>
        </div>
      </section>

      {stories.length ? (
        <section aria-labelledby="stories-title" className="section border-t border-line" data-world="person">
          <div className="wrap">
            <SectionHeading id="stories-title" title="Stories from the road" italic />
            <ul className="grid gap-x-[var(--gutter)] gap-y-16 md:grid-cols-2">
              {stories.map((d, i) => (
                <li key={d.slug} className={i === 0 ? 'md:col-span-2' : ''}>
                  <Link href={`/life/travel/${d.slug}`} className={`group grid gap-6 ${i === 0 ? 'lg:grid-cols-[1.4fr_1fr] lg:items-end' : ''}`}>
                    <Art src={d.cover} alt={d.place} seed={d.slug} className={i === 0 ? 'aspect-[16/10]' : 'aspect-[4/3]'} />
                    <div>
                      <p className="meta flex items-center gap-3">
                        {d.place}, {d.country} <SampleBadge show={d.sample} />
                      </p>
                      <h3 className={`person mt-2 transition-colors group-hover:text-gold ${i === 0 ? 'h1' : 'h3'}`}>{d.headline || d.place}</h3>
                      {d.dek ? <p className="mt-3 max-w-[48ch] text-muted">{d.dek}</p> : null}
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>
      ) : null}

      {favorites.length || recommendations.length ? (
        <section aria-labelledby="recs-title" className="section border-t border-line" data-world="person">
          <div className="wrap grid-12 gap-y-12">
            <div className="col-span-12 lg:col-span-5">
              <h2 id="recs-title" className="h2 person">
                Favorites and recommendations
              </h2>
              {favorites.length ? (
                <ul className="mt-8 space-y-2 font-serif text-[1.5rem]">
                  {favorites.map((f) => (
                    <li key={f.slug}>
                      <Link href={`/life/travel/${f.slug}`} className="link-quiet">
                        {f.place}
                      </Link>{' '}
                      <SampleBadge show={f.sample} />
                    </li>
                  ))}
                </ul>
              ) : null}
            </div>
            <ul className="col-span-12 border-t border-line lg:col-span-7">
              {recommendations.map((r) => (
                <li key={`${r.slug}-${r.name}`} className="grid grid-cols-[1fr_auto] gap-4 border-b border-line py-4">
                  <div>
                    <p className="text-[1.0625rem]">{r.name}</p>
                    {r.note ? <p className="meta mt-1 text-[0.9375rem]">{r.note}</p> : null}
                  </div>
                  <p className="person self-start font-serif text-muted">{r.place}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>
      ) : null}

      {wishlist.length ? (
        <section aria-labelledby="wish-title" className="section border-t border-line" data-world="person">
          <div className="wrap grid-12 gap-y-8">
            <h2 id="wish-title" className="h2 person col-span-12 lg:col-span-5">
              Still on the list
            </h2>
            <ul className="col-span-12 lg:col-span-7">
              {wishlist.map((w) => (
                <li key={w.slug} className="flex flex-wrap items-baseline justify-between gap-4 border-b border-line py-5">
                  <span className="font-serif text-[clamp(1.5rem,3vw,2.25rem)] font-light">
                    {w.place} <SampleBadge show={w.sample} />
                  </span>
                  <span className="meta">{w.dek || w.country}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>
      ) : null}
    </>
  );
}
