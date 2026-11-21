import Link from 'next/link';
import { formatPartialDate } from '@/lib/dates';

type Props = {
  updatedOn: string;
  groups: { label: string; items: readonly string[] }[];
  reflection?: string | null;
  reflectionDate?: string | null;
};

export function NowSnapshot({ updatedOn, groups, reflection, reflectionDate }: Props) {
  const filled = groups.filter((g) => g.items.length);
  if (!filled.length && !reflection) return null;
  return (
    <section aria-labelledby="now-title" className="section border-t border-line">
      <div className="wrap grid-12 gap-y-12">
        <div className="col-span-12 lg:col-span-4">
          <h2 id="now-title" className="h2">
            Right <span className="person">now</span>
          </h2>
          <p className="meta mt-5 text-[0.9375rem]">
            Updated <time dateTime={updatedOn}>{formatPartialDate(updatedOn, 'long')}</time>.{' '}
            <Link href="/now" className="link text-fg">
              The full Now page
            </Link>
          </p>
        </div>
        <div className="col-span-12 lg:col-span-8">
          <dl className="grid gap-x-10 gap-y-10 sm:grid-cols-2">
            {filled.map((g) => (
              <div key={g.label} className="border-t border-line pt-4">
                <dt className="label">{g.label}</dt>
                <dd className="mt-3">
                  <ul className="space-y-2 font-serif text-[1.25rem] leading-snug">
                    {g.items.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </dd>
              </div>
            ))}
          </dl>
          {reflection ? (
            <blockquote className="mt-14 border-l border-[var(--gold)] pl-6">
              <p className="person font-serif text-[clamp(1.375rem,2.4vw,1.875rem)] leading-snug">{reflection}</p>
              {reflectionDate ? <footer className="meta mt-3">{formatPartialDate(reflectionDate, 'long')}</footer> : null}
            </blockquote>
          ) : null}
        </div>
      </div>
    </section>
  );
}
