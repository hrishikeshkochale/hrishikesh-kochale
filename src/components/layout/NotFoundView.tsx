import Link from 'next/link';
import { Contours } from '@/components/ui/Contours';

const destinations = [
  { href: '/', label: 'Home' },
  { href: '/work', label: 'Work' },
  { href: '/lab', label: 'Innovation Lab' },
  { href: '/life', label: 'Life' },
  { href: '/journal', label: 'Journal' },
  { href: '/contact', label: 'Contact' },
];

export function NotFoundView() {
  return (
    <section className="relative flex min-h-[100svh] items-center overflow-hidden" data-world="person">
      <Contours seed="404" width={1200} height={800} className="absolute inset-0 h-full w-full text-gold opacity-25" levels={24} peak={{ x: 0.7, y: 0.5, strength: 0.5 }} drift />
      <div className="wrap relative py-32">
        <p className="mono text-[0.8125rem] text-muted">Error 404, coordinates unknown</p>
        <h1 className="display mt-6">
          Off the <span className="person text-gold">map.</span>
        </h1>
        <p className="lede mt-8 max-w-[36ch]">
          This page does not exist, or it moved. The trail picks up again from any of these.
        </p>
        <ul className="mt-10 flex flex-wrap gap-3">
          {destinations.map((d) => (
            <li key={d.href}>
              <Link href={d.href} className="btn">
                {d.label}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
