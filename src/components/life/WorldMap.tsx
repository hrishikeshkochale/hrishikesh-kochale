'use client';

import Link from 'next/link';
import { useState } from 'react';
import { SampleBadge } from '@/components/ui/SampleBadge';

export type Pin = {
  slug: string;
  place: string;
  country: string;
  kind: 'home' | 'journey' | 'wishlist';
  x: number;
  y: number;
  when: string;
  headline?: string | null;
  dek?: string | null;
  sample?: boolean;
  photos: number;
  hasStory: boolean;
};

const KIND_LABEL = { home: 'Home base', journey: 'Journey', wishlist: 'Bucket list' } as const;

/**
 * Interactive pins over a server-rendered base map. The list beside the map is
 * the accessible way in; selecting either one selects both.
 */
export function WorldMap({ width, height, base, pins }: { width: number; height: number; base: React.ReactNode; pins: Pin[] }) {
  const [filter, setFilter] = useState<'all' | Pin['kind']>('all');
  const [selected, setSelected] = useState<string | null>(pins.find((p) => p.kind === 'journey')?.slug ?? pins[0]?.slug ?? null);
  const shown = pins.filter((p) => filter === 'all' || p.kind === filter);
  const current = pins.find((p) => p.slug === selected) ?? null;

  return (
    <div className="grid-12 gap-y-10">
      <div className="col-span-12 lg:col-span-9">
        <div className="mb-6 flex flex-wrap gap-2" role="group" aria-label="Filter places">
          {(['all', 'journey', 'home', 'wishlist'] as const).map((f) => (
            <button key={f} type="button" className="tag cursor-pointer" aria-pressed={filter === f} onClick={() => setFilter(f)}>
              {f === 'all' ? 'Everywhere' : f === 'journey' ? 'Journeys' : f === 'home' ? 'Home bases' : 'Bucket list'}
              <span className="mono">{f === 'all' ? pins.length : pins.filter((p) => p.kind === f).length}</span>
            </button>
          ))}
        </div>
        <div className="relative">
          {base}
          <svg viewBox={`0 0 ${width} ${height}`} className="absolute inset-0 h-full w-full" aria-hidden="true">
            {shown.map((p) => {
              const isSel = p.slug === selected;
              const r = isSel ? 7 : 4.5;
              return (
                <g key={p.slug} transform={`translate(${p.x} ${p.y})`} className="cursor-pointer" onClick={() => setSelected(p.slug)}>
                  <circle r={16} fill="transparent" />
                  {isSel ? <circle r={14} fill="none" stroke="var(--gold)" strokeOpacity={0.5} /> : null}
                  {p.kind === 'home' ? (
                    <rect x={-r} y={-r} width={r * 2} height={r * 2} fill="var(--gold)" />
                  ) : p.kind === 'journey' ? (
                    <circle r={r} fill="var(--gold)" />
                  ) : (
                    <circle r={r} fill="var(--bg)" stroke="var(--gold)" strokeWidth={1.5} strokeDasharray="2 2" />
                  )}
                  {isSel ? (
                    <text x={14} y={-12} fontSize={15} fill="var(--fg)" fontFamily="var(--font-serif)" fontStyle="italic" paintOrder="stroke" stroke="var(--bg)" strokeWidth={4}>
                      {p.place}
                    </text>
                  ) : null}
                </g>
              );
            })}
          </svg>
        </div>
        <p className="meta mt-4 flex flex-wrap gap-x-6 gap-y-1">
          <span className="flex items-center gap-2">
            <span aria-hidden="true" className="h-2 w-2 bg-gold" /> Home base
          </span>
          <span className="flex items-center gap-2">
            <span aria-hidden="true" className="h-2 w-2 rounded-full bg-gold" /> Journey
          </span>
          <span className="flex items-center gap-2">
            <span aria-hidden="true" className="h-2 w-2 rounded-full border border-dashed border-gold" /> Bucket list
          </span>
          <span className="flex items-center gap-2">
            <span aria-hidden="true" className="h-2 w-4" style={{ background: 'var(--gold-wash)' }} /> Countries visited
          </span>
        </p>
      </div>

      <div className="col-span-12 lg:col-span-3">
        <div className="border-t border-line pt-5" aria-live="polite">
          {current ? (
            <div>
              <p className="meta">
                {KIND_LABEL[current.kind]}
                {current.when ? `, ${current.when}` : ''}
              </p>
              <h3 className="h3 person mt-2">
                {current.place} <SampleBadge show={current.sample} />
              </h3>
              <p className="meta mt-1">{current.country}</p>
              {current.headline ? <p className="mt-4 font-serif text-[1.125rem] leading-snug">{current.headline}</p> : null}
              {current.dek ? <p className="mt-2 text-[0.9375rem] text-muted">{current.dek}</p> : null}
              {current.hasStory ? (
                <Link href={`/life/travel/${current.slug}`} className="btn mt-6" data-world="person">
                  Read the story{current.photos ? ` and see ${current.photos} photos` : ''}
                </Link>
              ) : null}
            </div>
          ) : (
            <p className="meta">Choose a place on the map or in the list.</p>
          )}
        </div>
        <ul className="mt-8 space-y-0.5 border-t border-line pt-4">
          {shown.map((p) => (
            <li key={p.slug}>
              <button
                type="button"
                aria-pressed={p.slug === selected}
                onClick={() => setSelected(p.slug)}
                className={`flex w-full items-baseline justify-between gap-3 py-1.5 text-left text-[0.9375rem] transition-colors ${
                  p.slug === selected ? 'text-gold' : 'text-muted hover:text-fg'
                }`}
              >
                <span className="person font-serif text-[1.0625rem]">{p.place}</span>
                <span className="mono shrink-0 text-[0.75rem]">{p.when}</span>
              </button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
