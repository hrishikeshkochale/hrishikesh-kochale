import Image from 'next/image';
import { Contours } from './Contours';

type Props = {
  src?: string | null;
  alt: string;
  seed: string;
  tone?: 'gold' | 'blue' | 'muted';
  className?: string;
  sizes?: string;
  priority?: boolean;
  peak?: boolean;
};

/**
 * A photograph when one has been uploaded, otherwise a procedural contour plate
 * unique to the entry. Photos are added through the admin.
 */
export function Art({ src, alt, seed, tone = 'gold', className = '', sizes = '(min-width: 1024px) 50vw, 100vw', priority, peak = true }: Props) {
  if (src) {
    return (
      <div className={`relative overflow-hidden bg-raised ${className}`}>
        <Image src={src} alt={alt} fill sizes={sizes} priority={priority} className="object-cover" />
      </div>
    );
  }
  const color = tone === 'gold' ? 'text-gold' : tone === 'blue' ? 'text-blue' : 'text-muted';
  return (
    <div className={`relative overflow-hidden bg-raised ${className}`} role="img" aria-label={alt}>
      <Contours
        seed={seed}
        className={`absolute inset-0 h-full w-full ${color} opacity-70`}
        levels={16}
        peak={peak ? { x: 0.62, y: 0.45, strength: 0.35 } : undefined}
      />
    </div>
  );
}
