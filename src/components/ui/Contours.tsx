type Props = {
  seed: string | number;
  className?: string;
  levels?: number;
  width?: number;
  height?: number;
  peak?: { x: number; y: number; strength: number };
  drift?: boolean;
  strokeWidth?: number;
};

export function contourUrl({ seed, levels = 14, width = 600, height = 400, peak, strokeWidth = 1 }: Omit<Props, 'className' | 'drift'>) {
  const params = new URLSearchParams({ s: String(seed), l: String(levels), w: String(width), h: String(height), sw: String(strokeWidth) });
  if (peak) {
    params.set('px', String(peak.x));
    params.set('py', String(peak.y));
    params.set('ps', String(peak.strength));
  }
  return `/art/contours?${params.toString()}`;
}

/**
 * Procedural topographic lines. The artwork is a cached SVG used as a mask, so the
 * lines take the current text colour (set with text-gold, text-blue and so on).
 */
export function Contours({ className = '', drift = false, ...rest }: Props) {
  const url = `url("${contourUrl(rest)}")`;
  return (
    <div aria-hidden="true" className={`${className} overflow-hidden`}>
      <div
        className={`h-full w-full ${drift ? 'drift' : ''}`}
        style={{
          backgroundColor: 'currentColor',
          maskImage: url,
          WebkitMaskImage: url,
          maskSize: 'cover',
          WebkitMaskSize: 'cover',
          maskPosition: 'center',
          WebkitMaskPosition: 'center',
          maskRepeat: 'no-repeat',
          WebkitMaskRepeat: 'no-repeat',
        }}
      />
    </div>
  );
}
