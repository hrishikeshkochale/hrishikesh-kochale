import { yearOf } from '@/lib/dates';
import type { TimelineEvent } from '@/lib/timeline';

const COLOR = { professional: 'var(--blue)', education: 'var(--fg)', personal: 'var(--gold)' } as const;

/** Every dated event as a dot, stacked by year and colored by world. */
export function YearDots({ events }: { events: TimelineEvent[] }) {
  const years = events.map((e) => yearOf(e.date)).filter((y): y is number => y !== null);
  if (!years.length) return null;
  const min = Math.min(...years);
  const max = Math.max(...years, new Date().getFullYear());
  const span = max - min + 1;
  const byYear = new Map<number, TimelineEvent[]>();
  for (const e of events) {
    const y = yearOf(e.date);
    if (y) byYear.set(y, [...(byYear.get(y) ?? []), e]);
  }
  const tallest = Math.max(...[...byYear.values()].map((v) => v.length));
  const W = 960;
  const col = W / span;
  const r = Math.min(9, col / 3.2);
  const H = 40 + tallest * (r * 2 + 6);

  return (
    <figure>
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-labelledby="yd-title yd-desc">
        <title id="yd-title">Events per year</title>
        <desc id="yd-desc">
          {[...byYear.entries()]
            .sort((a, b) => a[0] - b[0])
            .map(([y, list]) => `${y}: ${list.length}`)
            .join(', ')}
        </desc>
        <line x1={0} x2={W} y1={H - 24} y2={H - 24} stroke="var(--line)" />
        {Array.from({ length: span }, (_, i) => {
          const year = min + i;
          const cx = col * i + col / 2;
          const list = byYear.get(year) ?? [];
          return (
            <g key={year}>
              {list.map((e, j) => (
                <circle
                  key={e.id}
                  cx={cx}
                  cy={H - 24 - 10 - j * (r * 2 + 6) - r}
                  r={r}
                  fill={e.world === 'personal' ? 'none' : COLOR[e.world]}
                  stroke={COLOR[e.world]}
                  strokeWidth={1.4}
                  strokeDasharray={e.sample ? '2 2' : undefined}
                >
                  <title>{`${e.label}: ${e.title}`}</title>
                </circle>
              ))}
              <text x={cx} y={H - 6} textAnchor="middle" fontSize="12" fill="var(--fg-muted)" fontFamily="var(--font-mono)">
                {year}
              </text>
            </g>
          );
        })}
      </svg>
      <figcaption className="meta mt-3 flex flex-wrap gap-x-6 gap-y-1">
        <span className="flex items-center gap-2">
          <span aria-hidden="true" className="h-2.5 w-2.5 rounded-full bg-blue" /> Work
        </span>
        <span className="flex items-center gap-2">
          <span aria-hidden="true" className="h-2.5 w-2.5 rounded-full bg-fg" /> Education
        </span>
        <span className="flex items-center gap-2">
          <span aria-hidden="true" className="h-2.5 w-2.5 rounded-full border border-gold" /> Life
        </span>
        <span className="flex items-center gap-2">
          <span aria-hidden="true" className="h-2.5 w-2.5 rounded-full border border-dashed border-gold" /> Sample entry
        </span>
      </figcaption>
    </figure>
  );
}
