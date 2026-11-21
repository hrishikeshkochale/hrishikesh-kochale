'use client';

import Link from 'next/link';
import { useMemo, useState } from 'react';
import { SampleBadge } from '@/components/ui/SampleBadge';
import { yearOf } from '@/lib/dates';
import type { TimelineEvent } from '@/lib/timeline';

const WORLD_LABEL: Record<TimelineEvent['world'], string> = {
  professional: 'Work',
  education: 'Education',
  personal: 'Life',
};

const WORLD_COLOR: Record<TimelineEvent['world'], string> = {
  professional: 'bg-blue',
  education: 'bg-fg',
  personal: 'bg-gold',
};

/**
 * One timeline for both worlds. A year rail on top doubles as a histogram;
 * filters narrow it to work, education or life.
 */
export function LifeTimeline({ events }: { events: TimelineEvent[] }) {
  const [filter, setFilter] = useState<'all' | TimelineEvent['world']>('all');
  const [year, setYear] = useState<number | null>(null);

  const filtered = useMemo(() => events.filter((e) => filter === 'all' || e.world === filter), [events, filter]);
  const years = useMemo(() => {
    const all = events.map((e) => yearOf(e.date)).filter((y): y is number => y !== null);
    if (!all.length) return [];
    const min = Math.min(...all);
    const max = Math.max(...all, new Date().getFullYear());
    return Array.from({ length: max - min + 1 }, (_, i) => min + i);
  }, [events]);
  const counts = useMemo(() => {
    const m = new Map<number, number>();
    for (const e of filtered) {
      const y = yearOf(e.date);
      if (y) m.set(y, (m.get(y) ?? 0) + 1);
    }
    return m;
  }, [filtered]);
  const maxCount = Math.max(1, ...counts.values());
  const shown = year ? filtered.filter((e) => yearOf(e.date) === year) : filtered;

  return (
    <div>
      <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Filter the timeline">
        {(['all', 'professional', 'education', 'personal'] as const).map((f) => (
          <button key={f} type="button" className="tag cursor-pointer" aria-pressed={filter === f} onClick={() => setFilter(f)}>
            {f === 'all' ? 'Everything' : WORLD_LABEL[f]}
          </button>
        ))}
      </div>

      <div className="mt-10 overflow-x-auto no-scrollbar">
        <ol className="flex min-w-max items-end gap-1 border-b border-line" aria-label="Years">
          {years.map((y) => {
            const c = counts.get(y) ?? 0;
            const active = year === y;
            return (
              <li key={y}>
                <button
                  type="button"
                  onClick={() => setYear(active ? null : y)}
                  aria-pressed={active}
                  aria-label={`${y}, ${c} ${c === 1 ? 'event' : 'events'}`}
                  disabled={!c}
                  className="group flex w-16 flex-col items-center gap-2 pb-3 disabled:cursor-default sm:w-20"
                >
                  <span className="flex h-16 items-end">
                    <span
                      className={`block w-px transition-colors ${active ? 'bg-gold' : c ? 'bg-fg group-hover:bg-gold' : 'bg-line'}`}
                      style={{ height: `${c ? 18 + (c / maxCount) * 46 : 6}px` }}
                    />
                  </span>
                  <span className={`mono text-[0.75rem] ${active ? 'text-gold' : c ? 'text-fg' : 'text-muted'}`}>{y}</span>
                </button>
              </li>
            );
          })}
        </ol>
      </div>

      <ol className="mt-4">
        {shown.map((e) => (
          <li key={e.id} className="grid-12 gap-y-1 border-b border-line py-5">
            <span className="mono col-span-12 text-[0.8125rem] text-muted sm:col-span-2">{e.label}</span>
            <span className="col-span-12 flex items-center gap-2 text-[0.8125rem] text-muted sm:col-span-2">
              <span aria-hidden="true" className={`h-1.5 w-1.5 rounded-full ${WORLD_COLOR[e.world]}`} />
              {WORLD_LABEL[e.world]}
            </span>
            <div className="col-span-12 sm:col-span-8">
              <p className={`text-[1.0625rem] ${e.world === 'personal' ? 'person font-serif text-[1.25rem]' : ''}`}>
                {e.href ? (
                  <Link href={e.href} className="link-quiet">
                    {e.title}
                  </Link>
                ) : (
                  e.title
                )}{' '}
                <SampleBadge show={e.sample} />
              </p>
              {e.detail ? <p className="mt-1 max-w-[60ch] text-[0.9375rem] text-muted">{e.detail}</p> : null}
            </div>
          </li>
        ))}
      </ol>
      {year ? (
        <button type="button" className="link meta mt-6" onClick={() => setYear(null)}>
          Show every year
        </button>
      ) : null}
    </div>
  );
}
