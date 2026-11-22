import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { Constellation } from '@/components/home/Constellation';
import { Contours } from '@/components/ui/Contours';
import { JsonLd } from '@/components/ui/JsonLd';
import { PageHeader } from '@/components/ui/PageHeader';
import { getHobbies } from '@/lib/content';
import { connections, interests } from '@/lib/identity';
import { breadcrumbJsonLd, pageMetadata } from '@/lib/seo';

export const metadata: Metadata = pageMetadata({
  title: 'Hobbies',
  description: 'Music and singing, travel, hiking, cooking and sport: the life of Hrishikesh Kochale outside work.',
  path: '/hobbies',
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
      <path d={pts.join('')} fill="none" stroke="currentColor" strokeWidth="1.2" vectorEffect="non-scaling-stroke" opacity="0.85" />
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

const ART: Record<string, (seed: string) => ReactNode> = {
  waveform: () => <Waveform />,
  contours: (seed) => <Contours seed={seed} className="absolute inset-0 h-full w-full text-gold opacity-70" levels={14} />,
  peaks: (seed) => <Contours seed={seed} className="absolute inset-0 h-full w-full text-gold opacity-80" levels={22} peak={{ x: 0.5, y: 0.5, strength: 0.7 }} />,
  table: () => <Table />,
  pitch: () => <Pitch />,
};

export default async function HobbiesPage() {
  const hobbies = await getHobbies();
  const items = (hobbies?.items ?? []).filter((h) => h.title);

  return (
    <>
      <JsonLd data={breadcrumbJsonLd([{ name: 'Home', path: '/' }, { name: 'Hobbies', path: '/hobbies' }])} />
      <PageHeader
        world="person"
        title="Outside the algorithm."
        lede={hobbies?.intro}
        art={<Contours seed="hobbies" width={900} height={600} className="absolute -right-[5%] top-0 h-full w-[60%] text-gold opacity-[0.14]" levels={24} drift />}
      >
        {items.length ? (
          <nav aria-label="Hobbies on this page" className="mt-10 flex flex-wrap gap-x-6 gap-y-2 text-[0.9375rem]">
            {items.map((h) => (
              <a key={h.id || h.title} href={`#${h.id}`} className="link-quiet">
                {h.title}
              </a>
            ))}
          </nav>
        ) : null}
      </PageHeader>

      <section aria-label="Hobbies" className="section pt-14" data-world="person">
        <div className="wrap">
          <ul className="space-y-[clamp(3.5rem,8vw,7rem)]">
            {items.map((h, i) => (
              <li key={h.id || h.title} id={h.id || undefined} className="grid-12 scroll-mt-[calc(var(--header-h)+2rem)] items-center gap-y-8">
                <div className={`relative col-span-12 aspect-[3/2] overflow-hidden rounded-[4px] bg-raised md:col-span-6 ${i % 2 ? 'md:order-2 md:col-start-7' : ''}`}>
                  {(ART[h.art] ?? ART.contours)(`hobby-${h.id}`)}
                </div>
                <div className={`col-span-12 md:col-span-5 ${i % 2 ? 'md:order-1 md:col-start-1' : 'md:col-start-8'}`}>
                  <h2 className="h1 person text-gold">{h.title}</h2>
                  <p className="mt-6 max-w-[42ch] font-serif text-[1.25rem] leading-[1.5] text-fg/85">{h.body}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <Constellation interests={interests} connections={connections} />
    </>
  );
}
