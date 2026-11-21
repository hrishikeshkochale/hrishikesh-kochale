import type { Metadata } from 'next';
import Link from 'next/link';
import { CapabilityMap, type CapabilityDomain } from '@/components/work/CapabilityMap';
import { CareerTimeline, type Role } from '@/components/work/CareerTimeline';
import { JourneyChart } from '@/components/work/JourneyChart';
import { ResumeActions } from '@/components/work/ResumeActions';
import { JsonLd } from '@/components/ui/JsonLd';
import { PageHeader } from '@/components/ui/PageHeader';
import { Paragraphs } from '@/components/ui/Paragraphs';
import { SampleBadge } from '@/components/ui/SampleBadge';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { EmptyState } from '@/components/ui/EmptyState';
import { getAchievements, getEducation, getExperience, getGoals, getProjects, getSettings, getSkills } from '@/lib/content';
import { formatPartialDate, formatRange } from '@/lib/dates';
import { findEvidence } from '@/lib/evidence';
import { breadcrumbJsonLd, pageMetadata } from '@/lib/seo';

export const metadata: Metadata = pageMetadata({
  title: 'Work: Ideas into Impact',
  description:
    'Professional experience, education and capabilities of Hrishikesh Kochale across market research, data analytics, business intelligence, AI and technology strategy.',
  path: '/work',
});

const KIND_LABEL: Record<string, string> = { milestone: 'Milestone', certification: 'Certification', award: 'Award', publication: 'Publication' };

export default async function WorkPage() {
  const [settings, experience, education, skills, achievements, projects, goals] = await Promise.all([
    getSettings(),
    getExperience(),
    getEducation(),
    getSkills(),
    getAchievements(),
    getProjects(),
    getGoals(),
  ]);

  const current = experience.find((e) => !e.end);
  const roles: Role[] = experience.map((e) => ({
    slug: e.slug,
    role: e.role,
    organization: e.organization,
    organizationNote: e.organizationNote,
    location: e.location,
    range: formatRange(e.start, e.end),
    current: !e.end,
    chapter: e.chapter,
    summary: e.summary,
    story: e.story,
    responsibilities: e.responsibilities,
    achievements: e.achievements,
    initiatives: e.initiatives,
    skills: e.skills,
    focus: e.focus,
    sample: e.sample,
  }));

  const sources = [
    ...experience.map((e) => ({ label: `${e.role}, ${e.organization}`, href: '/work#experience', terms: [...e.skills, ...e.initiatives, ...e.responsibilities] })),
    ...projects.map((p) => ({ label: p.title, href: `/lab/${p.slug}`, terms: [...p.stack, p.tagline ?? '', p.architecture ?? ''] })),
  ];
  const domains: CapabilityDomain[] = skills.map((d) => ({
    slug: d.slug,
    domain: d.domain,
    description: d.description,
    skills: d.skills.map((s) => ({ name: s.name, context: s.context, evidence: findEvidence(s.name, sources) })),
  }));

  const learning = goals.filter((g) => !g.achieved && (g.area === 'learning' || g.area === 'professional'));

  return (
    <>
      <JsonLd data={breadcrumbJsonLd([{ name: 'Home', path: '/' }, { name: 'Work', path: '/work' }])} />
      <PageHeader
        world="professional"
        title={<>Ideas into Impact.</>}
        lede={
          current
            ? `${current.role} at ${current.organization}, working where research, data and AI meet business decisions.`
            : settings.roleLine
        }
        aside={<ResumeActions pdf={settings.resumePdf} linkedin={settings.linkedin} github={settings.github} />}
        art={<div className="measure-grid absolute inset-0 opacity-60" />}
      >
        <nav aria-label="On this page" className="mt-10 flex flex-wrap gap-x-6 gap-y-2 text-[0.9375rem]">
          <a href="#experience" className="link-quiet">Experience</a>
          <a href="#education" className="link-quiet">Education</a>
          <a href="#capabilities" className="link-quiet">Capabilities</a>
          <a href="#achievements" className="link-quiet">Achievements</a>
        </nav>
      </PageHeader>

      <section aria-labelledby="experience" className="section">
        <div className="wrap">
          <SectionHeading id="experience" title="How the work grew" note="From engineering projects to market intelligence and AI products." />
          <CareerTimeline roles={roles} />
        </div>
      </section>

      <section aria-labelledby="education" className="section border-t border-line">
        <div className="wrap">
          <SectionHeading id="education" title="The academic journey" note="Three degrees, each one a step from machines toward data and decisions." />
          <JourneyChart
            spans={[
              ...education.map((e) => ({ label: e.degree, sub: e.institution, start: e.start ?? '', end: e.end, kind: 'education' as const })),
              ...experience.map((e) => ({ label: e.role, sub: e.organization, start: e.start ?? '', end: e.end || null, kind: 'work' as const })),
            ]}
          />
          <ul className="mt-16 grid gap-x-[var(--gutter)] gap-y-12 md:grid-cols-3">
            {education.map((e) => (
              <li key={e.slug} className="border-t border-line pt-6">
                <p className="mono text-[0.8125rem] text-muted">{formatRange(e.start, e.end)}</p>
                <h3 className="h3 mt-3">
                  {e.degree} <SampleBadge show={e.sample} />
                </h3>
                <p className="mt-2">{e.institution}</p>
                {e.institutionDetail ? <p className="meta mt-1">{e.institutionDetail}</p> : null}
                {e.gpa ? (
                  <p className="mt-4 text-[0.9375rem] text-muted">
                    GPA <span className="mono text-fg">{e.gpa}</span>
                  </p>
                ) : null}
                {e.story ? <p className="mt-4 text-[0.9375rem] text-muted">{e.story}</p> : null}
                {e.research ? <Paragraphs text={e.research} className="mt-4 text-[0.9375rem]" /> : null}
                {e.coursework.length ? (
                  <ul className="mt-4 flex flex-wrap gap-2">
                    {e.coursework.map((c) => (
                      <li key={c} className="tag">
                        {c}
                      </li>
                    ))}
                  </ul>
                ) : null}
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section aria-labelledby="capabilities" className="section border-t border-line">
        <div className="wrap">
          <SectionHeading id="capabilities" title="Capability map" note="Grouped by what the skills do together. Numbers show how many roles and projects use each one." />
          <CapabilityMap domains={domains} />
        </div>
      </section>

      <section aria-labelledby="achievements" className="section border-t border-line">
        <div className="wrap">
          <SectionHeading id="achievements" title="Milestones and achievements" />
          {achievements.length ? (
            <ol className="border-t border-line">
              {achievements.map((a) => (
                <li key={a.slug} className="grid-12 gap-y-2 border-b border-line py-6">
                  <span className="mono col-span-12 text-[0.8125rem] text-muted md:col-span-2">{formatPartialDate(a.date)}</span>
                  <span className="col-span-12 md:col-span-2">
                    <span className="tag">{KIND_LABEL[a.kind]}</span>
                  </span>
                  <div className="col-span-12 md:col-span-8">
                    <h3 className="text-[1.25rem] font-serif">
                      {a.url ? (
                        <a href={a.url} className="link" target="_blank" rel="noopener">
                          {a.title}
                        </a>
                      ) : (
                        a.title
                      )}{' '}
                      <SampleBadge show={a.sample} />
                    </h3>
                    <p className="mt-1 text-[0.9375rem] text-muted">{[a.issuer, a.description].filter(Boolean).join('. ')}</p>
                  </div>
                </li>
              ))}
            </ol>
          ) : (
            <EmptyState title="Achievements will appear here">Certifications, awards and milestones are added in the admin.</EmptyState>
          )}
          {learning.length ? (
            <div className="mt-14 grid-12">
              <h3 className="label col-span-12 mb-4 md:col-span-4">Working toward</h3>
              <ul className="col-span-12 space-y-3 md:col-span-8">
                {learning.map((g) => (
                  <li key={g.slug} className="font-serif text-[1.25rem]">
                    {g.title} <SampleBadge show={g.sample} />
                    {g.note ? <span className="block font-sans text-[0.9375rem] text-muted">{g.note}</span> : null}
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
        </div>
      </section>

      {settings.openTo.length ? (
        <section aria-labelledby="open-to" className="section border-t border-line">
          <div className="wrap grid-12 gap-y-8">
            <h2 id="open-to" className="h2 col-span-12 md:col-span-5">
              Open to
            </h2>
            <ul className="col-span-12 space-y-2 font-serif text-[1.5rem] md:col-span-7">
              {settings.openTo.map((o) => (
                <li key={o}>{o}</li>
              ))}
            </ul>
          </div>
        </section>
      ) : null}

      <section aria-label="Continue" className="border-t border-line" data-world="professional">
        <div className="wrap flex flex-wrap items-end justify-between gap-8 py-16">
          <div>
            <p className="meta">See the work itself</p>
            <Link href="/lab" className="h2 mt-2 block transition-colors hover:text-blue">
              The Innovation Lab
            </Link>
          </div>
          <Link href="/contact?topic=opportunity" className="btn">
            Talk about a role or project
          </Link>
        </div>
      </section>
    </>
  );
}
