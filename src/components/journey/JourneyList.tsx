'use client';

import { useState } from 'react';
import { Figures } from '@/components/ui/Figures';
import { formatRange, yearOf } from '@/lib/dates';
import type { JourneyEntry } from '@/lib/journey';

type Filter = 'all' | 'education' | 'work';

const FILTERS: { value: Filter; label: string }[] = [
  { value: 'all', label: 'Everything' },
  { value: 'education', label: 'Education' },
  { value: 'work', label: 'Career' },
];

/** The journey, oldest first, grouped by the year each chapter began. */
export function JourneyList({ entries }: { entries: JourneyEntry[] }) {
  const [filter, setFilter] = useState<Filter>('all');
  const shown = filter === 'all' ? entries : entries.filter((e) => e.kind === filter);

  return (
    <div>
      <div className="mb-10 flex flex-wrap gap-2" role="group" aria-label="Show education, career or both">
        {FILTERS.map((f) => (
          <button key={f.value} type="button" className="tag cursor-pointer" aria-pressed={filter === f.value} onClick={() => setFilter(f.value)}>
            {f.label}
          </button>
        ))}
      </div>

      <ol className="border-t border-line">
        {shown.map((e, i) => {
          const year = yearOf(e.start);
          const showYear = i === 0 || yearOf(shown[i - 1].start) !== year;
          const isEdu = e.kind === 'education';
          return (
            <li key={e.id} id={e.id} className="grid-12 scroll-mt-[calc(var(--header-h)+1.5rem)] gap-y-5 border-b border-line py-10 md:py-12">
              <div className="col-span-12 md:col-span-2">
                {showYear ? <p className="figure-num text-[clamp(2rem,3.4vw,3rem)]">{year}</p> : <p className="sr-only">{year}</p>}
              </div>

              <div className="col-span-12 md:col-span-7">
                <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[0.8125rem]">
                  <span className="flex items-center gap-2 font-medium">
                    <span aria-hidden="true" className={`h-[5px] w-4 ${isEdu ? 'bg-fg' : 'bg-blue'}`} />
                    {isEdu ? 'Education' : 'Career'}
                  </span>
                  <span className="mono text-muted">{formatRange(e.start, e.end, 'today')}</span>
                </p>
                {e.chapter ? <p className="person mt-4 text-[1.125rem] text-gold">{e.chapter}</p> : null}
                <h3 className={`h3 ${e.chapter ? 'mt-1' : 'mt-4'}`}>{e.title}</h3>
                <p className="mt-1.5 text-[1.0625rem]">
                  {e.organization}
                  {e.organizationNote ? <span className="text-muted">, {e.organizationNote}</span> : null}
                </p>
                {e.summary ? <p className="body-copy mt-5 text-fg/80">{e.summary}</p> : null}

                {e.highlights.length ? (
                  <ul className="mt-6 space-y-2.5 text-[0.9375rem] text-fg/80">
                    {e.highlights.map((h) => (
                      <li key={h} className="flex gap-3">
                        <span aria-hidden="true" className={`mt-[0.62em] h-px w-3 shrink-0 ${isEdu ? 'bg-fg' : 'bg-blue'}`} />
                        <span>
                          <Figures text={h} />
                        </span>
                      </li>
                    ))}
                  </ul>
                ) : null}

                {e.research ? (
                  <p className="mt-6 text-[0.9375rem] text-fg/80">
                    <Figures text={e.research} />
                  </p>
                ) : null}

                {e.tags.length ? (
                  <ul className="mt-6 flex flex-wrap gap-2" aria-label={isEdu ? 'Coursework' : 'Skills used'}>
                    {e.tags.map((t) => (
                      <li key={t} className="tag">
                        {t}
                      </li>
                    ))}
                  </ul>
                ) : null}
              </div>

              {e.figure ? (
                <div className="col-span-12 md:col-span-3 md:border-l md:border-line md:pl-6">
                  <p className={`figure-num text-[clamp(2.75rem,4.6vw,4rem)] ${isEdu ? 'text-fg' : 'text-blue'}`}>{e.figure.value}</p>
                  <p className="mt-2 max-w-[22ch] text-[0.875rem] text-muted">{e.figure.label}</p>
                </div>
              ) : null}
            </li>
          );
        })}
      </ol>
    </div>
  );
}
