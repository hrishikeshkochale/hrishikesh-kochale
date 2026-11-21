import type { Metadata } from 'next';
import Link from 'next/link';
import { LifeTimeline } from '@/components/data/LifeTimeline';
import { Art } from '@/components/ui/Art';
import { Contours } from '@/components/ui/Contours';
import { JsonLd } from '@/components/ui/JsonLd';
import { PageHeader } from '@/components/ui/PageHeader';
import { Paragraphs } from '@/components/ui/Paragraphs';
import { SampleBadge } from '@/components/ui/SampleBadge';
import { SectionHeading } from '@/components/ui/SectionHeading';
import {
  getAchievements,
  getDestinations,
  getEducation,
  getExperience,
  getMoments,
  getProfile,
  getProjects,
  getSettings,
} from '@/lib/content';
import { breadcrumbJsonLd, pageMetadata } from '@/lib/seo';
import { buildTimeline } from '@/lib/timeline';

export const metadata: Metadata = pageMetadata({
  title: 'About',
  description: 'The story behind the name: from mechanical engineering to technology management, data analytics and AI, and the life around the work.',
  path: '/about',
  type: 'profile',
});

export default async function AboutPage() {
  const [settings, profile, education, experience, achievements, moments, destinations, projects] = await Promise.all([
    getSettings(),
    getProfile(),
    getEducation(),
    getExperience(),
    getAchievements(),
    getMoments(),
    getDestinations(),
    getProjects(),
  ]);

  const events = buildTimeline({ education, experience, achievements, moments, destinations, projects });
  const current = experience.find((e) => !e.end);

  return (
    <>
      <JsonLd data={breadcrumbJsonLd([{ name: 'Home', path: '/' }, { name: 'About', path: '/about' }])} />
      <PageHeader
        title={
          <>
            The story behind <span className="person">the name.</span>
          </>
        }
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
                  {current.role}, {current.organization}
                </dd>
              </div>
            ) : null}
            {settings.location ? (
              <div>
                <dt className="meta">Based in</dt>
                <dd className="mt-1">{settings.location}</dd>
              </div>
            ) : null}
          </dl>
        }
        art={<Contours seed="about" width={1000} height={600} className="absolute -right-[10%] top-0 h-full w-[70%] text-gold opacity-[0.12]" levels={20} />}
      />

      {profile?.chapters.length ? (
        <section aria-labelledby="chapters" className="section">
          <div className="wrap">
            <SectionHeading id="chapters" title="From machines to markets" note="Engineering, then technology, business, data and AI." />
            <ol className="border-t border-line">
              {profile.chapters.map((c, i) => (
                <li key={c.title} className="grid-12 gap-y-3 border-b border-line py-10">
                  <span className="mono col-span-2 text-[0.8125rem] text-muted md:col-span-1">{String(i + 1).padStart(2, '0')}</span>
                  <span className="mono col-span-10 text-[0.8125rem] text-muted md:col-span-2">{c.period}</span>
                  <h3 className="h3 col-span-12 md:col-span-4">
                    {c.title} <SampleBadge show={c.sample} />
                  </h3>
                  <Paragraphs text={c.body} className="body-copy col-span-12 text-[1.0625rem] text-muted md:col-span-5" />
                </li>
              ))}
            </ol>
          </div>
        </section>
      ) : null}

      <section aria-labelledby="timeline" className="section border-t border-line">
        <div className="wrap">
          <SectionHeading id="timeline" title="The timeline" note="Education, work and life on one line. Choose a year to focus on it." />
          <LifeTimeline events={events} />
        </div>
      </section>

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
            <SectionHeading id="values" title="What guides the work" />
            <ul className="grid gap-x-[var(--gutter)] gap-y-12 md:grid-cols-3">
              {profile.values.map((v) => (
                <li key={v.title} className="border-t border-line pt-6">
                  <h3 className="h3">
                    {v.title} <SampleBadge show={v.sample} />
                  </h3>
                  <Paragraphs text={v.body} className="mt-4 text-muted" />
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
              What comes <span className="person">next</span>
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
          <Link href="/work" data-world="professional" className="group py-6">
            <span className="meta">The professional story</span>
            <span className="h2 mt-2 block transition-colors group-hover:text-blue">Ideas into Impact</span>
          </Link>
          <Link href="/life" data-world="person" className="group py-6 sm:text-right">
            <span className="meta">The rest of the story</span>
            <span className="h2 person mt-2 block transition-colors group-hover:text-gold">Outside the Algorithm</span>
          </Link>
        </div>
      </section>
    </>
  );
}
