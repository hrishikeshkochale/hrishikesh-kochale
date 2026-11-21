import { seedFrom } from '@/lib/art/contours';

/** Generated album sleeve: concentric arcs whose spacing and offset come from the title. */
export function Sleeve({ title, artist }: { title: string; artist: string }) {
  const seed = seedFrom(`${title}${artist}`);
  const rings = 6 + (seed % 7);
  const cx = 30 + (seed % 40);
  const cy = 30 + ((seed >> 3) % 40);
  const hue = seed % 2 === 0 ? 'var(--gold)' : 'var(--blue)';
  return (
    <svg viewBox="0 0 100 100" className="aspect-square w-full bg-raised" role="img" aria-label={`Sleeve for ${title} by ${artist}`}>
      {Array.from({ length: rings }, (_, i) => (
        <circle key={i} cx={cx} cy={cy} r={8 + i * (70 / rings)} fill="none" stroke={hue} strokeOpacity={0.25 + (i / rings) * 0.6} strokeWidth={0.6} />
      ))}
      <text x="6" y="92" fontSize="5.5" fill="var(--fg)" fontFamily="var(--font-serif)" fontStyle="italic">
        {title.length > 28 ? `${title.slice(0, 27)}…` : title}
      </text>
    </svg>
  );
}
