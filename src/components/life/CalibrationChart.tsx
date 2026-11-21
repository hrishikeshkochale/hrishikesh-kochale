type Bucket = { label: string; min: number; max: number; count: number; hitRate: number | null; expected: number };

/** Stated confidence against how often those predictions came true. The diagonal is perfect calibration. */
export function CalibrationChart({ buckets }: { buckets: Bucket[] }) {
  const S = 320;
  const pad = 36;
  const inner = S - pad - 10;
  const x = (p: number) => pad + ((p - 0.5) / 0.5) * inner;
  const y = (p: number) => 10 + (1 - p) * inner;
  const points = buckets.filter((b) => b.hitRate !== null && b.count > 0);

  return (
    <figure>
      <svg viewBox={`0 0 ${S} ${S}`} className="w-full max-w-[22rem]" role="img" aria-labelledby="cal-title cal-desc">
        <title id="cal-title">Calibration</title>
        <desc id="cal-desc">
          {points.length
            ? points.map((b) => `${b.label} percent confidence: ${Math.round((b.hitRate ?? 0) * 100)} percent correct over ${b.count}`).join('. ')
            : 'No resolved predictions yet.'}
        </desc>
        {[0.5, 0.75, 1].map((t) => (
          <g key={t}>
            <line x1={x(t)} x2={x(t)} y1={10} y2={10 + inner} stroke="var(--line)" />
            <text x={x(t)} y={S - 8} textAnchor="middle" fontSize="10" fill="var(--fg-muted)" fontFamily="var(--font-mono)">
              {Math.round(t * 100)}%
            </text>
          </g>
        ))}
        {[0, 0.5, 1].map((t) => (
          <g key={t}>
            <line x1={pad} x2={pad + inner} y1={y(t)} y2={y(t)} stroke="var(--line)" />
            <text x={pad - 6} y={y(t) + 3} textAnchor="end" fontSize="10" fill="var(--fg-muted)" fontFamily="var(--font-mono)">
              {Math.round(t * 100)}%
            </text>
          </g>
        ))}
        <line x1={x(0.5)} y1={y(0.5)} x2={x(1)} y2={y(1)} stroke="var(--fg-muted)" strokeDasharray="3 4" />
        {points.map((b) => (
          <g key={b.label}>
            <circle cx={x(b.expected)} cy={y(b.hitRate!)} r={4 + Math.min(10, b.count * 2)} fill="var(--gold)" fillOpacity={0.25} stroke="var(--gold)" />
          </g>
        ))}
      </svg>
      <figcaption className="meta mt-2 max-w-[22rem]">
        Horizontal: stated confidence. Vertical: share that came true. Points on the dashed line are perfectly calibrated; larger points hold more predictions.
      </figcaption>
    </figure>
  );
}
