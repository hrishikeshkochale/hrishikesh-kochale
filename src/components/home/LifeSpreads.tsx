import Link from 'next/link';
import { Art } from '@/components/ui/Art';
import { SampleBadge } from '@/components/ui/SampleBadge';

export type Spread = {
  href: string;
  kicker: string;
  title: string;
  dek?: string | null;
  image?: string | null;
  seed: string;
  sample?: boolean;
};

/** A magazine spread for the personal world: one lead story and two supporting ones. */
export function LifeSpreads({ lead, supporting }: { lead?: Spread; supporting: Spread[] }) {
  if (!lead) return null;
  return (
    <section aria-labelledby="life-title" className="section border-t border-line" data-world="person">
      <div className="wrap">
        <div className="grid-12 mb-14 gap-y-4">
          <h2 id="life-title" className="h2 person col-span-12 md:col-span-8">
            Outside the algorithm
          </h2>
          <p className="meta col-span-12 self-end text-[0.9375rem] md:col-span-4 md:text-right">
            <Link href="/life" className="link">
              Music, mountains, kitchens, stadiums and unfamiliar places
            </Link>
          </p>
        </div>

        <div className="grid-12 gap-y-14">
          <Link href={lead.href} className="group col-span-12 lg:col-span-7">
            <Art src={lead.image} alt={lead.title} seed={lead.seed} className="aspect-[16/11]" />
            <div className="mt-6 flex items-center gap-3">
              <span className="label">{lead.kicker}</span>
              <SampleBadge show={lead.sample} />
            </div>
            <h3 className="h2 person mt-3 transition-colors group-hover:text-gold">{lead.title}</h3>
            {lead.dek ? <p className="mt-4 max-w-[52ch] text-muted">{lead.dek}</p> : null}
          </Link>

          <div className="col-span-12 grid gap-12 sm:grid-cols-2 lg:col-span-4 lg:col-start-9 lg:grid-cols-1">
            {supporting.map((s) => (
              <Link key={s.href} href={s.href} className="group block">
                <Art src={s.image} alt={s.title} seed={s.seed} className="aspect-[4/3]" tone={s.kicker === 'Hiking' ? 'gold' : 'muted'} />
                <div className="mt-4 flex items-center gap-3">
                  <span className="label">{s.kicker}</span>
                  <SampleBadge show={s.sample} />
                </div>
                <h3 className="h3 person mt-2 transition-colors group-hover:text-gold">{s.title}</h3>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
