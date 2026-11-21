import Image from 'next/image';
import Link from 'next/link';
import { Contours } from '@/components/ui/Contours';

type Stop = { label: string; coordinate: string };

type Props = {
  name: string;
  headlineProfessional: string;
  headlinePersonal: string;
  statement?: string | null;
  portrait?: string | null;
  portraitAlt?: string | null;
  stops: Stop[];
  location?: string | null;
};

/** A slow waveform drawn as one path: the music in the frame. */
function waveform(width: number, height: number, seed = 3) {
  const points: string[] = [];
  for (let x = 0; x <= width; x += 4) {
    const t = x / width;
    const envelope = Math.sin(Math.PI * t) ** 1.5;
    const y = height / 2 + envelope * (Math.sin(t * 38 + seed) * 0.55 + Math.sin(t * 91 + seed * 2) * 0.3 + Math.sin(t * 17) * 0.15) * (height / 2.2);
    points.push(`${x === 0 ? 'M' : 'L'}${x} ${y.toFixed(1)}`);
  }
  return points.join('');
}

export function Hero({ name, headlineProfessional, headlinePersonal, statement, portrait, portraitAlt, stops, location }: Props) {
  const [first, ...rest] = name.split(' ');
  const last = rest.join(' ');
  const current = stops[stops.length - 1];

  return (
    <section aria-labelledby="hero-name" className="relative min-h-[100svh] overflow-hidden pt-[calc(var(--header-h)+clamp(2rem,6vh,4.5rem))]">
      <div className="wrap grid-12 relative gap-y-12 pb-16">
        <div className="col-span-12 lg:col-span-8">
          {stops.length ? (
            <ol className="mb-10 hidden flex-wrap items-center gap-x-4 gap-y-2 text-[0.75rem] text-muted sm:flex" aria-label="Places along the way">
              {stops.map((s, i) => (
                <li key={s.label} className="flex items-center gap-4">
                  {i > 0 ? <span aria-hidden="true" className="block h-px w-8 bg-[var(--line-strong)]" /> : null}
                  <span>
                    <span className="mono">{s.coordinate}</span>
                    <span className="sr-only"> {s.label}</span>
                  </span>
                </li>
              ))}
            </ol>
          ) : null}

          <h1 id="hero-name" className="display">
            <span className="block">{first}</span>
            <span className="block pl-[8%]">{last}</span>
          </h1>

          <p className="mt-10 font-serif text-[clamp(1.75rem,3.4vw,3rem)] font-light leading-[1.06] tracking-[-0.02em]">
            <span className="block">{headlineProfessional}</span>
            <span className="person block text-gold">{headlinePersonal}</span>
          </p>

          {statement ? <p className="body-copy mt-8 max-w-[46ch] text-[1.125rem] leading-[1.6] text-muted">{statement}</p> : null}

          <div className="mt-10 flex flex-wrap items-center gap-x-10 gap-y-4">
            <Link href="/work" data-world="professional" className="group flex items-baseline gap-3">
              <span className="h-2 w-2 translate-y-[-2px] bg-blue" aria-hidden="true" />
              <span className="link-quiet font-serif text-[1.375rem] group-hover:text-blue">The Professional</span>
            </Link>
            <Link href="/life" data-world="person" className="group flex items-baseline gap-3">
              <span className="h-2 w-2 translate-y-[-2px] rounded-full bg-gold" aria-hidden="true" />
              <span className="link-quiet person font-serif text-[1.375rem] group-hover:text-gold">The Person</span>
            </Link>
          </div>
        </div>

        <figure className="col-span-12 sm:col-span-8 sm:col-start-3 lg:col-span-4 lg:col-start-9 lg:mt-24">
          <div className="relative aspect-[4/5] overflow-hidden bg-raised">
            {portrait ? (
              <Image
                src={portrait}
                alt={portraitAlt || `Portrait of ${name}`}
                fill
                priority
                sizes="(min-width: 1024px) 30vw, 80vw"
                className="object-cover grayscale-[15%]"
              />
            ) : (
              <div className="absolute inset-0 grid place-items-center" role="img" aria-label={`Monogram of ${name}`}>
                <span className="font-serif text-[clamp(6rem,14vw,11rem)] font-extralight leading-none tracking-[-0.06em] text-fg/90">
                  {first[0]}
                  <span className="person text-gold">{last[0]}</span>
                </span>
              </div>
            )}
            {/* Double exposure: measurement grid on the left half, contours on the right. */}
            <div className="measure-grid pointer-events-none absolute inset-y-0 left-0 w-1/2 opacity-80 mix-blend-screen" aria-hidden="true" />
            <div className="pointer-events-none absolute inset-y-0 right-0 w-1/2 overflow-hidden" aria-hidden="true">
              <Contours seed="hero-portrait" className="absolute inset-y-0 right-0 h-full w-[200%] max-w-none text-gold opacity-45" levels={18} peak={{ x: 0.7, y: 0.35, strength: 0.4 }} drift />
            </div>
            <div className="pointer-events-none absolute inset-y-0 left-1/2 w-px bg-gold/70" aria-hidden="true" />
            <svg viewBox="0 0 400 60" className="pointer-events-none absolute inset-x-0 bottom-4 h-12 w-full text-fg/50" aria-hidden="true" preserveAspectRatio="none">
              <path d={waveform(400, 60)} fill="none" stroke="currentColor" strokeWidth="1" vectorEffect="non-scaling-stroke" />
            </svg>
          </div>
          {current ? (
            <figcaption className="mt-3 flex items-baseline justify-between gap-4 text-[0.75rem] text-muted">
              <span className="mono">{current.coordinate}</span>
              <span>{location || current.label}</span>
            </figcaption>
          ) : null}
        </figure>
      </div>

      <div className="wrap pb-8" aria-hidden="true">
        <div className="flex items-center gap-4 text-[0.75rem] text-muted">
          <span className="block h-px w-16 bg-[var(--line-strong)]" />
          Scroll to meet him
        </div>
      </div>
    </section>
  );
}
