import Image from 'next/image';
import Link from 'next/link';
import type { ReactNode } from 'react';

type Props = {
  name: string;
  headlineProfessional: string;
  headlinePersonal: string;
  statement?: string | null;
  portrait?: string | null;
  portraitAlt?: string | null;
  caption?: { left: string; right?: string } | null;
  journey?: ReactNode;
};

/** Corner ticks that frame the portrait like a viewfinder. */
function Ticks() {
  const tick = 'absolute h-4 w-4 border-blue';
  return (
    <span aria-hidden="true" className="pointer-events-none absolute -inset-2">
      <span className={`${tick} left-0 top-0 border-l-2 border-t-2`} />
      <span className={`${tick} right-0 top-0 border-r-2 border-t-2`} />
      <span className={`${tick} bottom-0 left-0 border-b-2 border-l-2`} />
      <span className={`${tick} bottom-0 right-0 border-b-2 border-r-2`} />
    </span>
  );
}

export function Hero({ name, headlineProfessional, headlinePersonal, statement, portrait, portraitAlt, caption, journey }: Props) {
  const [first, ...rest] = name.split(' ');
  const last = rest.join(' ');

  return (
    <section aria-labelledby="hero-name" className="glow relative overflow-hidden pt-[calc(var(--header-h)+clamp(2rem,6vh,4.5rem))]">
      <div className="wrap grid-12 relative items-center gap-y-12 pb-14">
        <div className="col-span-12 lg:col-span-7">
          <h1 id="hero-name" className="display text-[clamp(3rem,7.4vw,8.25rem)]">
            <span className="block">{first}</span>
            <span className="block text-blue">{last}</span>
          </h1>

          <p className="mt-9 text-[clamp(1.5rem,2.6vw,2.375rem)] font-semibold leading-[1.1] tracking-[-0.03em] [font-stretch:108%]">
            <span className="block">{headlineProfessional}</span>
            <span className="person block text-gold">{headlinePersonal}</span>
          </p>

          {statement ? <p className="body-copy mt-7 max-w-[50ch] text-[1.125rem] leading-[1.6] text-fg/80">{statement}</p> : null}

          <div className="mt-9 flex flex-wrap items-center gap-3" data-world="professional">
            <Link href="/projects" className="btn btn-solid">
              See the projects
            </Link>
            <Link href="/journey" className="btn">
              Walk the journey
            </Link>
          </div>
        </div>

        <figure className="col-span-10 col-start-2 sm:col-span-6 sm:col-start-4 lg:col-span-4 lg:col-start-9">
          <div className="relative">
            <Ticks />
            <div className="relative aspect-[4/5] overflow-hidden rounded-[4px] bg-raised">
              {portrait ? (
                <Image
                  src={portrait}
                  alt={portraitAlt || `Portrait of ${name}`}
                  fill
                  priority
                  sizes="(min-width: 1024px) 30vw, (min-width: 640px) 50vw, 80vw"
                  className="object-cover object-[50%_30%]"
                />
              ) : (
                <div className="absolute inset-0 grid place-items-center" role="img" aria-label={`Monogram of ${name}`}>
                  <span className="text-[clamp(6rem,14vw,11rem)] font-bold leading-none tracking-[-0.06em]">
                    {first[0]}
                    <span className="text-blue">{last[0]}</span>
                  </span>
                </div>
              )}
            </div>
          </div>
          {caption ? (
            <figcaption className="mt-4 flex items-baseline justify-between gap-4 text-[0.8125rem] text-muted">
              <span>{caption.left}</span>
              {caption.right ? <span className="mono">{caption.right}</span> : null}
            </figcaption>
          ) : null}
        </figure>
      </div>

      {journey ? (
        <div className="wrap pb-12">
          <div className="mb-4 flex flex-wrap items-baseline justify-between gap-3">
            <p className="text-[0.9375rem] font-semibold">Education and career, 2017 to today</p>
            <Link href="/journey" className="link meta text-[0.875rem]">
              The full timeline
            </Link>
          </div>
          {journey}
        </div>
      ) : null}
    </section>
  );
}
