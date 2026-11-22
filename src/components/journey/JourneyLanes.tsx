import Link from 'next/link';
import { parsePartialDate } from '@/lib/dates';

export type LaneSpan = {
  id: string;
  label: string;
  sub?: string;
  kind: 'education' | 'work';
  /** One or more periods, for example two roles at the same company. */
  segments: { start: string; end?: string | null }[];
};

function toYears(value: string | null | undefined, fallback: number, isEnd = false): number {
  const d = parsePartialDate(value);
  if (!d) return fallback;
  // A bare year as an end date means the end of that year.
  if (!d.month) return d.year + (isEnd ? 1 : 0);
  return d.year + (d.month - 1) / 12 + (isEnd ? 1 / 12 : 0);
}

const LANES = [
  { kind: 'education' as const, label: 'Education' },
  { kind: 'work' as const, label: 'Career' },
];

/**
 * Education and career as two lanes on one time axis, so the overlaps
 * (studying while working) are visible at a glance.
 */
export function JourneyLanes({ spans, now, compact = false }: { spans: LaneSpan[]; now: Date; compact?: boolean }) {
  if (!spans.length) return null;
  const nowYears = now.getFullYear() + now.getMonth() / 12 + now.getDate() / 365;
  const rows = spans.map((s) => ({
    ...s,
    parts: s.segments.map((seg) => ({
      a: toYears(seg.start, nowYears),
      b: seg.end ? toYears(seg.end, nowYears, true) : nowYears,
      open: !seg.end,
    })),
  }));
  const min = Math.floor(Math.min(...rows.flatMap((r) => r.parts.map((p) => p.a))));
  const max = Math.ceil(Math.max(nowYears, ...rows.flatMap((r) => r.parts.map((p) => p.b))));
  const pct = (v: number) => `${((v - min) / (max - min)) * 100}%`;
  const ticks = Array.from({ length: max - min + 1 }, (_, i) => min + i);
  const laneH = compact ? 'h-[3.75rem]' : 'h-[5.25rem]';

  return (
    <figure className="w-full">
      <div className="no-scrollbar overflow-x-auto">
        <div className={`relative ${compact ? 'min-w-[42rem]' : 'min-w-[48rem]'}`} aria-hidden="true">
          {/* Year grid */}
          <div className="pointer-events-none absolute inset-0">
            {ticks.map((t) => (
              <span key={t} className="absolute inset-y-0 w-px bg-[var(--line)]" style={{ left: pct(t) }} />
            ))}
            <span className="absolute inset-y-0 w-px bg-blue" style={{ left: pct(nowYears) }} />
          </div>

          {LANES.map((lane) => (
            <div key={lane.kind} className={`relative ${laneH} border-b border-line`}>
              {compact ? null : (
                <span className="absolute left-2 top-2 z-10 bg-bg pr-2 text-[0.75rem] text-muted">{lane.label}</span>
              )}
              {rows
                .filter((r) => r.kind === lane.kind)
                .map((r) => {
                  const first = r.parts[0];
                  return (
                    <div key={r.id}>
                      {r.parts.map((p, i) => (
                        <span
                          key={i}
                          className={`absolute bottom-3 h-[5px] ${r.kind === 'education' ? 'bg-fg' : 'bg-blue'}`}
                          style={{ left: pct(p.a), width: `calc(${pct(p.b)} - ${pct(p.a)} - 3px)` }}
                        >
                          {p.open ? <span className="pulse absolute -right-1 -top-[3px] h-[11px] w-[11px] rounded-full bg-blue" /> : null}
                        </span>
                      ))}
                      <span className="absolute bottom-6 whitespace-nowrap leading-tight" style={{ left: pct(first.a) }}>
                        <span className={`block font-semibold tracking-[-0.01em] ${compact ? 'text-[0.8125rem]' : 'text-[0.9375rem]'}`}>
                          {compact ? r.label : <Link href={`/journey#${r.id}`} tabIndex={-1} className="link-quiet">{r.label}</Link>}
                        </span>
                        {r.sub ? <span className={`block text-muted ${compact ? 'text-[0.75rem]' : 'text-[0.8125rem]'}`}>{r.sub}</span> : null}
                      </span>
                    </div>
                  );
                })}
            </div>
          ))}

          <div className="relative h-7">
            {ticks.map((t) => (
              <span key={t} className="mono absolute top-2 pl-1.5 text-[0.6875rem] text-muted" style={{ left: pct(t) }}>
                {t}
              </span>
            ))}
            <span className="mono absolute top-2 -translate-x-full pr-1.5 text-[0.6875rem] text-blue" style={{ left: pct(nowYears) }}>
              Today
            </span>
          </div>
        </div>
      </div>
      <ol className="sr-only">
        {rows.map((r) => (
          <li key={r.id}>
            {r.label}
            {r.sub ? `, ${r.sub}` : ''}: {r.parts.map((p) => `${Math.floor(p.a)} to ${p.open ? 'today' : Math.floor(p.b - 0.01)}`).join(' and ')}
          </li>
        ))}
      </ol>
      <p className="meta mt-2 sm:hidden" aria-hidden="true">
        Swipe the timeline sideways to see every year.
      </p>
      {compact ? (
        <figcaption className="meta mt-3 flex flex-wrap gap-x-6 gap-y-2">
          <span className="flex items-center gap-2">
            <span aria-hidden="true" className="h-[5px] w-6 bg-fg" /> Education
          </span>
          <span className="flex items-center gap-2">
            <span aria-hidden="true" className="h-[5px] w-6 bg-blue" /> Career
          </span>
        </figcaption>
      ) : null}
    </figure>
  );
}
