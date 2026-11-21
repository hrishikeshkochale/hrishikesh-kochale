import type { Metadata } from 'next';
import Link from 'next/link';
import { Contours } from '@/components/ui/Contours';
import { JsonLd } from '@/components/ui/JsonLd';
import { PageHeader } from '@/components/ui/PageHeader';
import { getDestinations, getMusic, getRecipes, getSettings, getSports, getTrails } from '@/lib/content';
import { breadcrumbJsonLd, pageMetadata } from '@/lib/seo';
import { pluralize } from '@/lib/text';

export const metadata: Metadata = pageMetadata({
  title: 'Life: Outside the Algorithm',
  description: 'Music, travel, hiking, cooking and sport: the life of Hrishikesh Kochale beyond work.',
  path: '/life',
});

function Waveform() {
  const pts: string[] = [];
  for (let x = 0; x <= 600; x += 3) {
    const t = x / 600;
    const env = Math.sin(Math.PI * t);
    const y = 200 + env * 120 * (Math.sin(t * 60) * 0.6 + Math.sin(t * 23 + 1) * 0.4);
    pts.push(`${x ? 'L' : 'M'}${x} ${y.toFixed(1)}`);
  }
  return (
    <svg viewBox="0 0 600 400" className="absolute inset-0 h-full w-full text-gold" aria-hidden="true" preserveAspectRatio="none">
      <path d={pts.join('')} fill="none" stroke="currentColor" strokeWidth="1.2" vectorEffect="non-scaling-stroke" opacity="0.8" />
      <line x1="0" x2="600" y1="200" y2="200" stroke="currentColor" strokeOpacity="0.2" />
    </svg>
  );
}

function Pitch() {
  return (
    <svg viewBox="0 0 600 400" className="absolute inset-0 h-full w-full text-gold" aria-hidden="true">
      <g fill="none" stroke="currentColor" strokeOpacity="0.6">
        <rect x="40" y="40" width="520" height="320" />
        <line x1="300" y1="40" x2="300" y2="360" />
        <circle cx="300" cy="200" r="56" />
        <rect x="40" y="120" width="80" height="160" />
        <rect x="480" y="120" width="80" height="160" />
      </g>
    </svg>
  );
}

function Table() {
  return (
    <svg viewBox="0 0 600 400" className="absolute inset-0 h-full w-full text-gold" aria-hidden="true">
      <g fill="none" stroke="currentColor" strokeOpacity="0.55">
        {[150, 110, 70].map((r) => (
          <circle key={r} cx="300" cy="200" r={r} />
        ))}
        <line x1="120" y1="200" x2="160" y2="200" />
        <line x1="440" y1="200" x2="480" y2="200" />
      </g>
    </svg>
  );
}

export default async function LifePage() {
  const [settings, music, destinations, trails, recipes, sports] = await Promise.all([
    getSettings(),
    getMusic(),
    getDestinations(),
    getTrails(),
    getRecipes(),
    getSports(),
  ]);
  const s = settings.sections;
  const places = destinations.filter((d) => d.kind !== 'wishlist');

  const entries = [
    s.music && {
      href: '/life/music',
      title: 'The Sound Room',
      label: 'Music and singing',
      dek: 'Records that shaped the ear, recordings of his own, and a turntable that only plays when you ask.',
      count: pluralize(music?.recordings.length ?? 0, 'recording'),
      art: <Waveform />,
    },
    s.travel && {
      href: '/life/travel',
      title: 'The World Through My Eyes',
      label: 'Travel',
      dek: 'A map of homes and journeys, with stories, cultures and the list of places still to see.',
      count: pluralize(places.length, 'place'),
      art: <Contours seed="life-travel" className="absolute inset-0 h-full w-full text-gold opacity-70" levels={14} />,
    },
    s.hiking && {
      href: '/life/hiking',
      title: 'Beyond the Horizon',
      label: 'Hiking',
      dek: 'Trail journals with distance, climb and the shape of each route.',
      count: pluralize(trails.filter((t) => !t.goal).length, 'trail'),
      art: <Contours seed="life-hiking" className="absolute inset-0 h-full w-full text-gold opacity-80" levels={22} peak={{ x: 0.5, y: 0.5, strength: 0.7 }} />,
    },
    s.cooking && {
      href: '/life/cooking',
      title: 'The Experimental Kitchen',
      label: 'Cooking',
      dek: 'Signature dishes, experiments and cocktails, scaled to whoever is at the table.',
      count: pluralize(recipes.length, 'recipe'),
      art: <Table />,
    },
    s.sports && {
      href: '/life/sports',
      title: 'The Competitive Spirit',
      label: 'Sports',
      dek: 'Teams, match days and a ledger of predictions, scored like a model.',
      count: pluralize(sports?.predictions.length ?? 0, 'prediction'),
      art: <Pitch />,
    },
  ].filter(Boolean) as { href: string; title: string; label: string; dek: string; count: string; art: React.ReactNode }[];

  return (
    <>
      <JsonLd data={breadcrumbJsonLd([{ name: 'Home', path: '/' }, { name: 'Life', path: '/life' }])} />
      <PageHeader
        world="person"
        title="Outside the Algorithm."
        lede="The rest of the story: music, mountains, kitchens, stadiums and unfamiliar places. Warmer, slower, and just as curious."
        art={<Contours seed="life-hub" width={900} height={600} className="absolute -right-[5%] top-0 h-full w-[60%] text-gold opacity-[0.14]" levels={24} drift />}
      />

      <section aria-label="Sections" className="section pt-10" data-world="person">
        <div className="wrap">
          <ul className="space-y-[clamp(4rem,9vw,8rem)]">
            {entries.map((e, i) => (
              <li key={e.href}>
                <Link href={e.href} className="group grid-12 items-center gap-y-8">
                  <div className={`relative col-span-12 aspect-[3/2] overflow-hidden bg-raised md:col-span-6 ${i % 2 ? 'md:order-2 md:col-start-7' : ''}`}>
                    <div className="absolute inset-0 transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.03]">{e.art}</div>
                  </div>
                  <div className={`col-span-12 md:col-span-5 ${i % 2 ? 'md:order-1 md:col-start-1' : 'md:col-start-8'}`}>
                    <p className="meta">{e.label}</p>
                    <h2 className="h1 person mt-4 transition-colors group-hover:text-gold">{e.title}</h2>
                    <p className="mt-5 max-w-[42ch] text-[1.0625rem] text-muted">{e.dek}</p>
                    <p className="mono mt-6 text-[0.8125rem] text-muted">{e.count}</p>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {s.lifeInData ? (
        <section aria-label="A Life in Data" className="border-t border-line">
          <Link href="/life-in-data" className="wrap group flex flex-wrap items-end justify-between gap-6 py-16">
            <div>
              <p className="meta">Both worlds, counted</p>
              <p className="h1 mt-2 transition-colors group-hover:text-gold">A Life in Data</p>
            </div>
            <span className="btn">Open the dashboard</span>
          </Link>
        </section>
      ) : null}
    </>
  );
}
