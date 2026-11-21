import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { MarkdocContent } from '@/components/journal/MarkdocContent';
import { ReadingProgress } from '@/components/journal/ReadingProgress';
import { Art } from '@/components/ui/Art';
import { JsonLd } from '@/components/ui/JsonLd';
import { Paragraphs } from '@/components/ui/Paragraphs';
import { SampleBadge } from '@/components/ui/SampleBadge';
import { getDestination, getDestinations } from '@/lib/content';
import { formatRange } from '@/lib/dates';
import { formatLatLng } from '@/lib/geo';
import { requireSection } from '@/lib/sections';
import { breadcrumbJsonLd, pageMetadata } from '@/lib/seo';
import { readingTime } from '@/lib/text';

type Params = { params: Promise<{ slug: string }> };

export async function generateStaticParams() {
  return (await getDestinations()).map((d) => ({ slug: d.slug }));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params;
  const d = await getDestination(slug);
  if (!d) return {};
  return pageMetadata({
    title: `${d.headline || d.place}: ${d.place}`,
    description: d.dek || `A travel story from ${d.place}, ${d.country}.`,
    path: `/life/travel/${slug}`,
    type: 'article',
  });
}

const KIND = { home: 'Home base', journey: 'Journey', wishlist: 'Bucket list' } as const;

export default async function DestinationPage({ params }: Params) {
  await requireSection('travel');
  const { slug } = await params;
  const [d, all] = await Promise.all([getDestination(slug), getDestinations()]);
  if (!d) notFound();
  const others = all.filter((x) => x.slug !== slug && x.kind !== 'wishlist' && x.storyText.trim()).slice(0, 2);

  return (
    <article data-world="person">
      <ReadingProgress />
      <JsonLd
        data={breadcrumbJsonLd([
          { name: 'Home', path: '/' },
          { name: 'Travel', path: '/life/travel' },
          { name: d.place, path: `/life/travel/${slug}` },
        ])}
      />
      <header className="pt-[calc(var(--header-h)+clamp(2.5rem,6vw,5rem))]">
        <div className="wrap">
          <Link href="/life/travel" className="link meta text-[0.9375rem]">
            The World Through My Eyes
          </Link>
          <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2 text-[0.8125rem] text-muted">
            <span>{KIND[d.kind]}</span>
            <span>
              {d.place}
              {d.region ? `, ${d.region}` : ''}, {d.country}
            </span>
            {d.latitude != null && d.longitude != null ? <span className="mono">{formatLatLng({ lat: d.latitude, lng: d.longitude })}</span> : null}
            {d.from ? <span className="mono">{d.kind === 'journey' ? formatRange(d.from, d.to || d.from) : formatRange(d.from, d.to, 'today')}</span> : null}
            {d.storyText ? <span>{readingTime(d.storyText)} min read</span> : null}
            <SampleBadge show={d.sample} />
          </div>
          <h1 className="display person mt-6 max-w-[14ch] text-[clamp(3rem,8vw,7.5rem)]">{d.headline || d.place}</h1>
          {d.dek ? <p className="lede mt-8 max-w-[40ch]">{d.dek}</p> : null}
        </div>
        <div className="wrap mt-12">
          <Art src={d.cover} alt={`${d.place}`} seed={d.slug} className="aspect-[21/9]" priority />
        </div>
      </header>

      <div className="wrap grid-12 gap-y-12 py-[clamp(3.5rem,7vw,6rem)]">
        <div className="col-span-12 lg:col-span-7 lg:col-start-2">
          {d.storyText ? <MarkdocContent node={d.story} /> : null}

          {d.culture ? (
            <section aria-labelledby="culture" className="mt-16 border-t border-line pt-8">
              <h2 id="culture" className="h3 person">
                Culture and table
              </h2>
              <Paragraphs text={d.culture} className="prose mt-4" />
            </section>
          ) : null}
        </div>

        <aside className="col-span-12 lg:col-span-3 lg:col-start-10">
          {d.recommendations.length ? (
            <div className="border-t border-line pt-5 lg:sticky lg:top-[calc(var(--header-h)+2rem)]">
              <h2 className="label mb-4">Recommendations</h2>
              <ul className="space-y-4">
                {d.recommendations.map((r) => (
                  <li key={r.name}>
                    <p className="font-serif text-[1.125rem] leading-snug">{r.name}</p>
                    {r.note ? <p className="meta mt-1 text-[0.875rem]">{r.note}</p> : null}
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
        </aside>
      </div>

      {d.photos.length ? (
        <section aria-label="Photographs" className="border-t border-line py-16">
          <div className="wrap grid gap-[var(--gutter)] sm:grid-cols-2 lg:grid-cols-3">
            {d.photos.map((p, i) =>
              p.image ? (
                <figure key={`${p.image}-${i}`} className={i % 5 === 0 ? 'sm:col-span-2 lg:col-span-2' : ''}>
                  <div className="relative aspect-[4/3] overflow-hidden bg-raised">
                    <Image src={p.image} alt={p.caption || d.place} fill className="object-cover" sizes="(min-width: 1024px) 40vw, 100vw" />
                  </div>
                  {p.caption ? <figcaption className="meta mt-2">{p.caption}</figcaption> : null}
                </figure>
              ) : null,
            )}
          </div>
        </section>
      ) : null}

      {others.length ? (
        <nav aria-label="More stories" className="border-t border-line">
          <div className="wrap grid gap-10 py-16 md:grid-cols-2">
            {others.map((o) => (
              <Link key={o.slug} href={`/life/travel/${o.slug}`} className="group">
                <span className="meta">{o.place}</span>
                <span className="h2 person mt-2 block transition-colors group-hover:text-gold">{o.headline || o.place}</span>
              </Link>
            ))}
          </div>
        </nav>
      ) : null}
    </article>
  );
}
