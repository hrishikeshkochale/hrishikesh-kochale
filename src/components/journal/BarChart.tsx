type Props = { title?: string; labels?: string; values?: string; unit?: string; source?: string };

/** A small, accessible bar chart for articles: SVG for sighted readers, a table for screen readers. */
export function BarChart({ title, labels = '', values = '', unit, source }: Props) {
  const names = labels.split(',').map((s) => s.trim()).filter(Boolean);
  const nums = values.split(',').map((s) => Number(s.trim()));
  const rows = names.map((name, i) => ({ name, value: Number.isFinite(nums[i]) ? nums[i] : 0 }));
  if (!rows.length) return null;
  const max = Math.max(...rows.map((r) => r.value), 1);
  const rowH = 34;
  const labelW = 150;
  const W = 640;
  const H = rows.length * rowH;
  const fmt = (v: number) => v.toLocaleString('en-US', { maximumFractionDigits: 2 });

  return (
    <figure className="not-prose my-10 font-sans">
      {title ? <figcaption className="h4 mb-4">{title}</figcaption> : null}
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full" aria-hidden="true">
        {rows.map((r, i) => {
          const w = ((W - labelW - 70) * r.value) / max;
          const y = i * rowH;
          return (
            <g key={r.name}>
              <text x={0} y={y + 21} fontSize="14" fill="var(--fg-muted)">
                {r.name}
              </text>
              <rect x={labelW} y={y + 9} width={Math.max(1, w)} height={16} fill={i === rows.findIndex((x) => x.value === max) ? 'var(--gold)' : 'var(--fg)'} opacity={0.9} />
              <text x={labelW + w + 8} y={y + 22} fontSize="13" fill="var(--fg)" fontFamily="var(--font-mono)">
                {fmt(r.value)}
              </text>
            </g>
          );
        })}
      </svg>
      <table className="sr-only">
        <caption>{title}</caption>
        <thead>
          <tr>
            <th scope="col">Label</th>
            <th scope="col">Value{unit ? ` (${unit})` : ''}</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.name}>
              <th scope="row">{r.name}</th>
              <td>{fmt(r.value)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      {unit || source ? (
        <p className="meta mt-3">
          {unit ? `Values in ${unit}.` : ''} {source ? `Source: ${source}.` : ''}
        </p>
      ) : null}
    </figure>
  );
}
