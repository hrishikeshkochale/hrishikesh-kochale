import type { Metadata } from 'next';
import Link from 'next/link';
import { Art } from '@/components/ui/Art';
import { Contours } from '@/components/ui/Contours';
import { JsonLd } from '@/components/ui/JsonLd';
import { PageHeader } from '@/components/ui/PageHeader';
import { Paragraphs } from '@/components/ui/Paragraphs';
import { SampleBadge } from '@/components/ui/SampleBadge';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { getEducation, getExperience, getProfile } from '@/lib/content';
import { shortOrganization, shortRole } from '@/lib/journey';
import { breadcrumbJsonLd, pageMetadata } from '@/lib/seo';

export const metadata: Metadata = pageMetadata({
  title: 'About',
  description: 'The story behind the name: from mechanical engineering to technology management, data analytics and AI systems, and the life around the work.',
  path: '/about',
  type: 'profile',
});

export default async function AboutPage() {
  const [profile, education, experience] = await Promise.all([getProfile(), getEducation(), getExperience()]);
  const current = experience.find((e) => !e.end);
  const degrees = education.filter((e) => e.gpa);

  return (
    <>
      <JsonLd data={breadcrumbJsonLd([{ name: 'Home', path: '/' }, { name: 'About', path: '/about' }])} />
      <PageHeader
        title="The story behind the name."
        lede={profile?.introduction}
        aside={
          <dl className="space-y-5 text-[0.9375rem]">
            <div>
              <dt className="meta">The name</dt>
              <dd className="mt-1">
                <span className="person font-serif text-[1.125rem]">Hrishikesh</span>, from the Sanskrit <em>hṛṣīkeśa</em>, the lord of the senses.
              </dd>
            </div>
            {current ? (
              <div>
                <dt className="meta">Today</dt>
                <dd className="mt-1">
                  {shortRole(current.role)}, {shortOrganization(current.organization)}
                </dd>
              </div>
            ) : null}
            {degrees.length ? (
              <div>
                <dt className="meta">Degrees</dt>
                <dd className="mt-1">
                  {degrees.map((e) => (
                    <span key={e.slug} className="block">
                      {e.degree.replace(/^Executive Master of Science in /, 'Executive MS, ').replace(/^Master of Science in /, 'MS, ').replace(/^Bachelor of /, 'B.E., ')}{' '}
                      <span className="mono text-muted">{e.gpa}</span>
                    </span>
                  ))}
                </dd>
              </div>
            ) : null}
          </dl>
        }
        art={<Contours seed="about" width={1000} height={600} className="absolute -right-[10%] top-0 h-full w-[70%] text-blue opacity-[0.12]" levels={20} />}
      />

      {profile?.chapters.length ? (
        <section aria-labelledby="chapters" className="section">
          <div className="wrap">
            <SectionHeading
              id="chapters"
              title="From machines to models"
              note={
                <Link href="/journey" className="link">
                  The full timeline, with every result
                </Link>
              }
            />
            <ol className="border-t border-line">
              {profile.chapters.map((c, i) => (
                <li key={c.title} className="grid-12 gap-y-3 border-b border-line py-10">
                  <span className="mono col-span-2 text-[0.8125rem] text-muted md:col-span-1">{String(i + 1).padStart(2, '0')}</span>
                  <span className="mono col-span-10 text-[0.8125rem] text-muted md:col-span-2">{c.period}</span>
                  <h3 className="h3 col-span-12 md:col-span-4">
                    {c.title} <SampleBadge show={c.sample} />
                  </h3>
                  <Paragraphs text={c.body} className="body-copy col-span-12 text-[1.0625rem] text-fg/75 md:col-span-5" />
                </li>
              ))}
            </ol>
          </div>
        </section>
      ) : null}

      {profile?.philosophy ? (
        <section aria-label="Philosophy" className="section border-t border-line" data-world="person">
          <div className="wrap grid-12">
            <blockquote className="col-span-12 lg:col-span-10 lg:col-start-2">
              <p className="person font-serif text-[clamp(2rem,4.6vw,4rem)] font-light leading-[1.08] tracking-[-0.02em]">{profile.philosophy}</p>
            </blockquote>
          </div>
        </section>
      ) : null}

      {profile?.values.length ? (
        <section aria-labelledby="values" className="section border-t border-line">
          <div className="wrap">
            <SectionHeading id="values" title="How I work" />
            <ul className="grid gap-x-[var(--gutter)] gap-y-12 md:grid-cols-3">
              {profile.values.map((v) => (
                <li key={v.title} className="border-t border-line pt-6">
                  <h3 className="h3">
                    {v.title} <SampleBadge show={v.sample} />
                  </h3>
                  <Paragraphs text={v.body} className="mt-4 text-fg/75" />
                </li>
              ))}
            </ul>
          </div>
        </section>
      ) : null}

      {profile?.ambitions || profile?.aspirations || profile?.curiosities.length ? (
        <section aria-labelledby="ahead" className="section border-t border-line">
          <div className="wrap grid-12 gap-y-12">
            <h2 id="ahead" className="h2 col-span-12 lg:col-span-4">
              What comes next
            </h2>
            <div className="col-span-12 space-y-10 lg:col-span-7 lg:col-start-6">
              {profile.ambitions ? (
                <div>
                  <h3 className="label mb-3">Ambitions</h3>
                  <Paragraphs text={profile.ambitions} className="prose" />
                </div>
              ) : null}
              {profile.aspirations ? (
                <div>
                  <h3 className="label mb-3">Aspirations</h3>
                  <Paragraphs text={profile.aspirations} className="prose" />
                </div>
              ) : null}
              {profile.curiosities.length ? (
                <div>
                  <h3 className="label mb-3">Questions I keep returning to</h3>
                  <ul className="space-y-3 font-serif text-[1.375rem] leading-snug">
                    {profile.curiosities.map((q) => (
                      <li key={q} className="person">
                        {q}
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}
            </div>
          </div>
        </section>
      ) : null}

      {profile?.scrapbook.length || profile?.quotes.length ? (
        <section aria-labelledby="scrapbook" className="section border-t border-line" data-world="person">
          <div className="wrap">
            <SectionHeading id="scrapbook" title="From the scrapbook" italic note="Photographs, milestones and the lines worth keeping." />
            <ul className="grid gap-x-[var(--gutter)] gap-y-16 sm:grid-cols-2 lg:grid-cols-3">
              {profile.scrapbook.map((s, i) => (
                <li key={`${s.caption}-${i}`} className={i % 3 === 1 ? 'lg:mt-24' : i % 3 === 2 ? 'lg:mt-10' : ''}>
                  <figure>
                    <Art src={s.image} alt={s.caption} seed={`scrap-${s.caption}`} className={i % 2 ? 'aspect-[4/5]' : 'aspect-[5/4]'} tone="gold" />
                    <figcaption className="mt-4">
                      <span className="mono text-[0.75rem] text-muted">{s.date}</span>
                      <p className="person mt-1 font-serif text-[1.375rem] leading-snug">
                        {s.caption} <SampleBadge show={s.sample} />
                      </p>
                      {s.reflection ? <p className="mt-2 text-[0.9375rem] text-muted">{s.reflection}</p> : null}
                    </figcaption>
                  </figure>
                </li>
              ))}
              {profile.quotes.map((q, i) => (
                <li key={`q-${i}`} className="self-center">
                  <blockquote className="border-l border-[var(--gold)] pl-5">
                    <p className="person font-serif text-[1.5rem] leading-snug">{q.text}</p>
                    {q.attribution ? <footer className="meta mt-3">{q.attribution}</footer> : null}
                  </blockquote>
                </li>
              ))}
            </ul>
          </div>
        </section>
      ) : null}

      <section aria-label="Continue" className="border-t border-line">
        <div className="wrap grid gap-px py-16 sm:grid-cols-2">
          <Link href="/journey" data-world="professional" className="group py-6">
            <span className="meta">The professional story</span>
            <span className="h2 mt-2 block transition-colors group-hover:text-blue">The journey</span>
          </Link>
          <Link href="/hobbies" data-world="person" className="group py-6 sm:text-right">
            <span className="meta">The rest of the story</span>
            <span className="h2 person mt-2 block transition-colors group-hover:text-gold">Hobbies</span>
          </Link>
        </div>
      </section>
    </>
  );
}
