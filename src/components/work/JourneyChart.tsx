import { parsePartialDate } from '@/lib/dates';

type Span = { label: string; sub: string; start: string; end?: string | null; kind: 'education' | 'work' };

function toYears(value: string | null | undefined, fallback: number): number {
  const d = parsePartialDate(value);
  if (!d) return fallback;
  return d.year + ((d.month ?? 1) - 1) / 12;
}

/**
 * Education and work as overlapping spans on one axis: the academic journey
 * shown alongside the career it fed into.
 */
export function JourneyChart({ spans }: { spans: Span[] }) {
  if (!spans.length) return null;
  const now = new Date();
  const nowYears = now.getFullYear() + now.getMonth() / 12;
  const rows = spans.map((s) => ({ ...s, a: toYears(s.start, nowYears), b: s.end ? toYears(s.end, nowYears) + (parsePartialDate(s.end)?.month ? 0 : 1) : nowYears }));
  const min = Math.floor(Math.min(...rows.map((r) => r.a)));
  const max = Math.ceil(Math.max(...rows.map((r) => r.b)));
  const W = 1000;
  const labelW = 0;
  const rowH = 46;
  const top = 30;
  const H = top + rows.length * rowH + 10;
  const x = (v: number) => labelW + ((v - min) / (max - min)) * (W - labelW);
  const ticks = Array.from({ length: max - min + 1 }, (_, i) => min + i);

  return (
    <figure>
      <div className="overflow-x-auto no-scrollbar">
        <svg viewBox={`0 0 ${W} ${H}`} className="min-w-[44rem] w-full" role="img" aria-labelledby="journey-title journey-desc">
          <title id="journey-title">Education and work over time</title>
          <desc id="journey-desc">
            {rows.map((r) => `${r.label}, ${r.sub}: ${Math.floor(r.a)} to ${r.end ? Math.floor(r.b - 0.01) : 'present'}`).join('. ')}
          </desc>
          {ticks.map((t) => (
            <g key={t}>
              <line x1={x(t)} x2={x(t)} y1={18} y2={H} stroke="var(--line)" />
              <text x={x(t) + 4} y={12} fontSize="11" fill="var(--fg-muted)" fontFamily="var(--font-mono)">
                {t}
              </text>
            </g>
          ))}
          {rows.map((r, i) => {
            const y = top + i * rowH;
            const color = r.kind === 'education' ? 'var(--fg)' : 'var(--blue)';
            const x1 = x(r.a);
            const x2 = Math.max(x1 + 6, x(r.b));
            // Keep the label inside the chart: start at the bar, end at the bar, or pin to the edge.
            const estimate = (r.label.length + r.sub.length + 2) * 7.3;
            const fitsStart = x1 + estimate <= W;
            const fitsEnd = x2 - estimate >= 0;
            const textX = fitsStart ? x1 : fitsEnd ? x2 : Math.max(0, W - estimate);
            const anchor = fitsStart || !fitsEnd ? 'start' : 'end';
            return (
              <g key={`${r.label}-${i}`}>
                <rect x={x1} y={y + 8} width={x2 - x1} height={4} fill={color} opacity={r.kind === 'education' ? 0.85 : 1} />
                {!r.end ? <circle cx={x2} cy={y + 10} r={4} fill="var(--blue)" /> : null}
                <text
                  x={textX}
                  y={y + 32}
                  textAnchor={anchor}
                  fontSize="14"
                  fill="var(--fg)"
                  fontFamily={r.kind === 'education' ? 'var(--font-serif)' : 'var(--font-sans)'}
                >
                  {r.label}
                  <tspan fill="var(--fg-muted)" fontSize="12.5">
                    {'  '}
                    {r.sub}
                  </tspan>
                </text>
              </g>
            );
          })}
        </svg>
      </div>
      <figcaption className="meta mt-4 flex flex-wrap gap-6">
        <span className="flex items-center gap-2">
          <span aria-hidden="true" className="h-1 w-6 bg-fg" /> Education
        </span>
        <span className="flex items-center gap-2">
          <span aria-hidden="true" className="h-1 w-6 bg-blue" /> Work
        </span>
      </figcaption>
    </figure>
  );
}
