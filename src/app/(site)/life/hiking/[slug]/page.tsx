import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ElevationProfile } from '@/components/life/ElevationProfile';
import { DifficultyMark } from '@/components/life/TrailList';
import { Distance, Elevation, UnitToggle, UnitsProvider } from '@/components/life/units';
import { Contours } from '@/components/ui/Contours';
import { JsonLd } from '@/components/ui/JsonLd';
import { Paragraphs } from '@/components/ui/Paragraphs';
import { SampleBadge } from '@/components/ui/SampleBadge';
import { getTrail, getTrails } from '@/lib/content';
import { formatPartialDate } from '@/lib/dates';
import { routePath } from '@/lib/profile';
import { requireSection } from '@/lib/sections';
import { breadcrumbJsonLd, pageMetadata } from '@/lib/seo';

type Params = { params: Promise<{ slug: string }> };

export async function generateStaticParams() {
  return (await getTrails()).map((t) => ({ slug: t.slug }));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params;
  const t = await getTrail(slug);
  if (!t) return {};
  return pageMetadata({ title: `${t.name}, ${t.park}`, description: `Hiking journal: ${t.name} in ${t.park}, ${t.region}.`, path: `/life/hiking/${slug}`, type: 'article' });
}

export default async function TrailPage({ params }: Params) {
  await requireSection('hiking');
  const { slug } = await params;
  const trail = await getTrail(slug);
  if (!trail) notFound();
  const route = routePath(trail.route, 400, 400);

  return (
    <UnitsProvider>
      <article data-world="person">
        <JsonLd
          data={breadcrumbJsonLd([
            { name: 'Home', path: '/' },
            { name: 'Hiking', path: '/life/hiking' },
            { name: trail.name, path: `/life/hiking/${slug}` },
          ])}
        />
        <header className="relative overflow-hidden border-b border-line pb-14 pt-[calc(var(--header-h)+clamp(2.5rem,6vw,5rem))]">
          <Contours seed={`trail-${slug}`} width={1200} height={560} className="absolute inset-0 h-full w-full text-gold opacity-[0.14]" levels={28} peak={{ x: 0.7, y: 0.4, strength: 0.7 }} />
          <div className="wrap relative">
            <Link href="/life/hiking" className="link meta text-[0.9375rem]">
              Beyond the Horizon
            </Link>
            <p className="mono mt-8 text-[0.8125rem] text-muted">{trail.goal ? 'Future goal' : formatPartialDate(trail.date, 'long')}</p>
            <h1 className="display person mt-4 max-w-[16ch] text-[clamp(3rem,8vw,7rem)]">
              {trail.name} <SampleBadge show={trail.sample} />
            </h1>
            <p className="lede mt-6">
              {trail.park}, {trail.region}
            </p>
            <div className="mt-10 flex flex-wrap items-end justify-between gap-6">
              <dl className="flex flex-wrap gap-x-12 gap-y-6">
                <div>
                  <dt className="meta">Distance</dt>
                  <dd className="figure-num mt-2 text-[2.5rem]">
                    <Distance km={trail.distance} />
                  </dd>
                </div>
                <div>
                  <dt className="meta">Elevation gain</dt>
                  <dd className="figure-num mt-2 text-[2.5rem]">
                    <Elevation m={trail.gain} />
                  </dd>
                </div>
                <div>
                  <dt className="meta">High point</dt>
                  <dd className="figure-num mt-2 text-[2.5rem]">
                    <Elevation m={trail.maxEle} />
                  </dd>
                </div>
                {trail.hours ? (
                  <div>
                    <dt className="meta">Moving time</dt>
                    <dd className="figure-num mt-2 text-[2.5rem]">
                      {trail.hours}
                      <span className="ml-1 text-[0.8em] text-muted">hr</span>
                    </dd>
                  </div>
                ) : null}
                <div>
                  <dt className="meta">Difficulty</dt>
                  <dd className="mt-4">
                    <DifficultyMark value={trail.difficulty} />
                  </dd>
                </div>
              </dl>
              <UnitToggle />
            </div>
          </div>
        </header>

        <div className="wrap grid-12 gap-y-14 py-[clamp(3.5rem,7vw,6rem)]">
          <section aria-labelledby="profile-title" className={`col-span-12 ${route ? 'lg:col-span-8' : ''}`}>
            <h2 id="profile-title" className="h3 person mb-6">
              Elevation profile
            </h2>
            {trail.elevations.length > 1 ? (
              <ElevationProfile elevations={trail.elevations} distanceKm={trail.distance} />
            ) : (
              <p className="meta">No elevation data recorded for this trail.</p>
            )}
          </section>
          {route ? (
            <section aria-labelledby="route-title" className="col-span-12 lg:col-span-4">
              <h2 id="route-title" className="h3 person mb-6">
                Route
              </h2>
              <svg viewBox="0 0 400 400" className="aspect-square w-full border border-line bg-raised text-gold" role="img" aria-label={`Route outline of ${trail.name}, from the uploaded GPX track.`}>
                <path d={route} fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinejoin="round" strokeLinecap="round" />
              </svg>
              <p className="meta mt-2">Traced from the GPX track. North is up.</p>
            </section>
          ) : null}

          {trail.journal ? (
            <section aria-labelledby="journal-title" className="col-span-12 lg:col-span-7">
              <h2 id="journal-title" className="h3 person mb-6">
                From the journal
              </h2>
              <Paragraphs text={trail.journal} className="prose" />
            </section>
          ) : null}
        </div>

        {trail.photos.length ? (
          <section aria-label="Trail photographs" className="border-t border-line py-16">
            <div className="wrap grid gap-[var(--gutter)] sm:grid-cols-2 lg:grid-cols-3">
              {trail.photos.map((p, i) =>
                p.image ? (
                  <figure key={`${p.image}-${i}`}>
                    <div className="relative aspect-[4/3] overflow-hidden bg-raised">
                      <Image src={p.image} alt={p.caption || trail.name} fill className="object-cover" sizes="(min-width: 1024px) 33vw, 100vw" />
                    </div>
                    {p.caption ? <figcaption className="meta mt-2">{p.caption}</figcaption> : null}
                  </figure>
                ) : null,
              )}
            </div>
          </section>
        ) : null}
      </article>
    </UnitsProvider>
  );
}
