'use client';

import Link from 'next/link';
import { SampleBadge } from '@/components/ui/SampleBadge';
import { formatPartialDate } from '@/lib/dates';
import { profilePaths } from '@/lib/profile';
import { Distance, Elevation, UnitToggle } from './units';

export type TrailSummary = {
  slug: string;
  name: string;
  park: string;
  region: string;
  date?: string | null;
  difficulty: string;
  distance: number | null;
  gain: number | null;
  maxEle: number | null;
  elevations: number[];
  sample?: boolean;
};

export const DIFFICULTY: Record<string, { label: string; level: number }> = {
  easy: { label: 'Easy', level: 1 },
  moderate: { label: 'Moderate', level: 2 },
  hard: { label: 'Hard', level: 3 },
  strenuous: { label: 'Strenuous', level: 4 },
};

export function DifficultyMark({ value }: { value: string }) {
  const d = DIFFICULTY[value] ?? DIFFICULTY.moderate;
  return (
    <span className="inline-flex items-center gap-2 text-[0.8125rem] text-muted" title={`Difficulty: ${d.label}`}>
      <span aria-hidden="true" className="flex items-end gap-[2px]">
        {[1, 2, 3, 4].map((n) => (
          <span key={n} className={`w-[3px] ${n <= d.level ? 'bg-gold' : 'bg-[var(--line-strong)]'}`} style={{ height: 4 + n * 3 }} />
        ))}
      </span>
      {d.label}
    </span>
  );
}

export function TrailStats({ completed, distance, gain, highest, sample }: { completed: number; distance: number; gain: number; highest: number | null; sample: boolean }) {
  return (
    <div>
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <p className="meta">Calculated from the recorded trails{sample ? '. Includes sample entries.' : '.'}</p>
        <UnitToggle />
      </div>
      <dl className="grid gap-x-[var(--gutter)] gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
        {[
          ['Trails completed', <>{completed}</>],
          ['Total distance', <Distance key="d" km={distance} />],
          ['Total elevation gain', <Elevation key="g" m={gain} />],
          ['Highest point reached', <Elevation key="h" m={highest} />],
        ].map(([label, value]) => (
          <div key={String(label)} className="border-t border-line pt-4">
            <dt className="meta">{label}</dt>
            <dd className="figure-num mt-3 text-[clamp(2.25rem,4vw,3.5rem)]">{value}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

export function TrailList({ trails }: { trails: TrailSummary[] }) {
  return (
    <ul className="border-t border-line">
      {trails.map((t) => {
        const p = profilePaths(t.elevations, 240, 56);
        return (
          <li key={t.slug} className="border-b border-line">
            <Link href={`/life/hiking/${t.slug}`} className="group grid-12 items-center gap-y-4 py-7">
              <div className="col-span-12 md:col-span-5">
                <p className="mono text-[0.75rem] text-muted">{formatPartialDate(t.date, 'long')}</p>
                <h3 className="person mt-1 font-serif text-[clamp(1.5rem,2.6vw,2.125rem)] leading-tight transition-colors group-hover:text-gold">
                  {t.name} <SampleBadge show={t.sample} />
                </h3>
                <p className="meta mt-1 text-[0.9375rem]">
                  {t.park}, {t.region}
                </p>
              </div>
              <div className="col-span-6 md:col-span-2">
                <DifficultyMark value={t.difficulty} />
              </div>
              <dl className="col-span-6 grid grid-cols-2 gap-2 text-[0.9375rem] md:col-span-2">
                <div>
                  <dt className="sr-only">Distance</dt>
                  <dd className="mono">
                    <Distance km={t.distance} />
                  </dd>
                </div>
                <div>
                  <dt className="sr-only">Elevation gain</dt>
                  <dd className="mono">
                    <Elevation m={t.gain} />
                  </dd>
                </div>
              </dl>
              <div className="col-span-12 md:col-span-3">
                {p.line ? (
                  <svg viewBox="0 0 240 56" className="h-14 w-full text-gold" aria-hidden="true" preserveAspectRatio="none">
                    <path d={p.area} fill="currentColor" opacity={0.12} />
                    <path d={p.line} fill="none" stroke="currentColor" strokeWidth={1.25} vectorEffect="non-scaling-stroke" />
                  </svg>
                ) : null}
              </div>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
