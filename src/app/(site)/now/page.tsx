import type { Metadata } from 'next';
import Link from 'next/link';
import { JsonLd } from '@/components/ui/JsonLd';
import { Paragraphs } from '@/components/ui/Paragraphs';
import { RelativeDays } from '@/components/ui/RelativeDays';
import { SampleBadge } from '@/components/ui/SampleBadge';
import { getBooks, getNow, getProjects } from '@/lib/content';
import { formatPartialDate } from '@/lib/dates';
import { breadcrumbJsonLd, pageMetadata } from '@/lib/seo';

export const metadata: Metadata = pageMetadata({
  title: "What I'm Up To Now",
  description: 'What Hrishikesh Kochale is building, learning, reading, listening to and exploring right now.',
  path: '/now',
});

export default async function NowPage() {
  const [now, books, projects] = await Promise.all([getNow(), getBooks(), getProjects()]);
  if (!now) {
    return (
      <div className="wrap section pt-40">
        <h1 className="h1">What I&rsquo;m Up To Now.</h1>
        <p className="lede mt-6">The Now page has not been written yet.</p>
      </div>
    );
  }

  const reading = [
    ...now.reading.map((r) => ({ title: r, sample: false })),
    ...books.filter((b) => b.state === 'reading').map((b) => ({ title: `${b.title}, ${b.author}`, sample: b.sample })),
  ];
  const building = projects.filter((p) => p.stage === 'building');

  const groups: { label: string; items: { title: string; sample?: boolean; href?: string }[]; world: 'professional' | 'person' }[] = [
    {
      label: 'Building',
      world: 'professional',
      items: now.building.map((b) => {
        const match = building.find((p) => b.toLowerCase().includes(p.title.toLowerCase()));
        return { title: b, href: match ? `/lab/${match.slug}` : undefined };
      }),
    },
    { label: 'Learning', world: 'professional', items: now.learning.map((t) => ({ title: t })) },
    { label: 'Current professional interests', world: 'professional', items: now.professionalInterests.map((t) => ({ title: t })) },
    { label: 'Experimenting with', world: 'professional', items: now.experiments.map((t) => ({ title: t })) },
    { label: 'Reading', world: 'person', items: reading },
    { label: 'Listening to', world: 'person', items: now.listening.map((t) => ({ title: t })) },
    { label: 'Exploring', world: 'person', items: now.exploring.map((t) => ({ title: t })) },
    { label: 'Personal goals', world: 'person', items: now.personalGoals.map((t) => ({ title: t })) },
  ].filter((g) => g.items.length) as typeof groups;

  return (
    <>
      <JsonLd data={breadcrumbJsonLd([{ name: 'Home', path: '/' }, { name: 'Now', path: '/now' }])} />
      <header className="border-b border-line pb-14 pt-[calc(var(--header-h)+clamp(3rem,8vw,7rem))]">
        <div className="wrap grid-12 gap-y-10">
          <h1 className="h1 col-span-12 lg:col-span-8">
            What I&rsquo;m Up To <span className="person">Now.</span>
          </h1>
          <div className="col-span-12 self-end lg:col-span-4 lg:border-l lg:border-line lg:pl-6">
            <p className="meta">Last updated</p>
            <p className="mt-1 font-serif text-[1.75rem] leading-tight">
              <time dateTime={now.updatedOn}>{formatPartialDate(now.updatedOn, 'long')}</time>
            </p>
            <p className="meta mt-2">
              <RelativeDays iso={now.updatedOn} /> A snapshot that changes as life does. Inspired by the{' '}
              <a href="https://nownownow.com/about" className="link" target="_blank" rel="noopener">
                now page movement
              </a>
              .
            </p>
          </div>
        </div>
      </header>

      <section aria-label="Right now" className="section pt-14">
        <div className="wrap">
          <dl className="grid gap-x-[var(--gutter)] gap-y-14 md:grid-cols-2">
            {groups.map((g) => (
              <div key={g.label} className="border-t border-line pt-5" data-world={g.world}>
                <dt className="label">{g.label}</dt>
                <dd className="mt-4">
                  <ul className="space-y-3">
                    {g.items.map((item) => (
                      <li key={item.title} className={`font-serif text-[clamp(1.375rem,2.2vw,1.75rem)] leading-snug ${g.world === 'person' ? 'person' : ''}`}>
                        {item.href ? (
                          <Link href={item.href} className="link-quiet hover:text-blue">
                            {item.title}
                          </Link>
                        ) : (
                          item.title
                        )}{' '}
                        <SampleBadge show={item.sample} />
                      </li>
                    ))}
                  </ul>
                </dd>
              </div>
            ))}
          </dl>

          {now.reflection ? (
            <section aria-labelledby="reflection" className="mt-24 grid-12" data-world="person">
              <h2 id="reflection" className="label col-span-12 mb-4 lg:col-span-3">
                Current reflection
                {now.reflectionDate ? <span className="mono mt-1 block">{formatPartialDate(now.reflectionDate, 'long')}</span> : null}
              </h2>
              <blockquote className="col-span-12 border-l border-[var(--gold)] pl-6 lg:col-span-8">
                <Paragraphs text={now.reflection} className="person font-serif text-[clamp(1.5rem,2.8vw,2.25rem)] font-light leading-[1.3]" />
              </blockquote>
            </section>
          ) : null}
        </div>
      </section>
    </>
  );
}
