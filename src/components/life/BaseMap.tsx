type Props = {
  width: number;
  height: number;
  visited: { name: string; d: string }[];
  label: string;
};

const mask = (url: string) => ({
  maskImage: `url(${url})`,
  WebkitMaskImage: `url(${url})`,
  maskSize: '100% 100%',
  WebkitMaskSize: '100% 100%',
  maskRepeat: 'no-repeat',
  WebkitMaskRepeat: 'no-repeat',
});

/**
 * World map. Land and borders come from cached SVG masks tinted with theme colours;
 * only the visited countries are drawn inline.
 */
export function BaseMap({ width, height, visited, label }: Props) {
  return (
    <div className="relative w-full" style={{ aspectRatio: `${width} / ${height}` }} role="img" aria-label={label}>
      <div className="absolute inset-0" style={{ background: 'var(--bg-raised)', ...mask('/art/world/land.svg') }} />
      <div className="absolute inset-0" style={{ background: 'var(--line-strong)', ...mask('/art/world/lines.svg') }} />
      <svg viewBox={`0 0 ${width} ${height}`} className="absolute inset-0 h-full w-full" aria-hidden="true">
        {visited.map((c) => (
          <path key={c.name} d={c.d} fill="var(--gold-wash)" stroke="var(--gold)" strokeWidth={0.8} strokeOpacity={0.7}>
            <title>{c.name}</title>
          </path>
        ))}
      </svg>
    </div>
  );
}
