import type { Metadata } from 'next';
import Link from 'next/link';
import { ResumeActions } from '@/components/work/ResumeActions';
import { getAchievements, getEducation, getExperience, getProjects, getSettings, getSkills } from '@/lib/content';
import { formatPartialDate, formatRange } from '@/lib/dates';
import { pageMetadata, siteUrl } from '@/lib/seo';

export const metadata: Metadata = pageMetadata({
  title: 'Résumé',
  description: 'The résumé of Hrishikesh Kochale: experience, education, skills and projects. Printable and downloadable.',
  path: '/work/resume',
});

export default async function ResumePage() {
  const [settings, experience, education, skills, achievements, projects] = await Promise.all([
    getSettings(),
    getExperience(),
    getEducation(),
    getSkills(),
    getAchievements(),
    getProjects(),
  ]);
  const real = <T extends { sample?: boolean }>(items: T[]) => items.filter((i) => !i.sample);
  const projectsShown = real(projects).filter((p) => p.tagline);
  const contacts = [
    settings.email ? { label: settings.email, href: `mailto:${settings.email}` } : null,
    settings.linkedin ? { label: settings.linkedin.replace(/^https?:\/\/(www\.)?/, ''), href: settings.linkedin } : null,
    settings.github ? { label: settings.github.replace(/^https?:\/\/(www\.)?/, ''), href: settings.github } : null,
    { label: siteUrl('/').replace(/^https?:\/\//, ''), href: siteUrl('/') },
  ].filter(Boolean) as { label: string; href: string }[];

  return (
    <div className="pt-[calc(var(--header-h)+2.5rem)] pb-24 print:pt-0 print:pb-0">
      <div className="wrap">
        <div className="no-print mb-10 flex flex-wrap items-center justify-between gap-4">
          <Link href="/work" className="link meta text-[0.9375rem]">
            Back to Work
          </Link>
          <ResumeActions variant="toolbar" pdf={settings.resumePdf} />
        </div>

        <article
          id="resume"
          data-compact="false"
          className="group/resume mx-auto max-w-[52rem] border border-line bg-bg px-[clamp(1.25rem,5vw,4rem)] py-[clamp(2rem,5vw,4rem)] print:max-w-none print:border-0 print:p-0"
        >
          <header className="border-b border-line pb-8">
            <h1 className="font-serif text-[clamp(2.25rem,5vw,3.5rem)] font-light leading-none tracking-[-0.02em]">{settings.name}</h1>
            {settings.roleLine ? <p className="mt-4 max-w-[60ch] text-[1.0625rem]">{settings.roleLine}</p> : null}
            <ul className="mt-4 flex flex-wrap gap-x-5 gap-y-1 text-[0.875rem] text-muted">
              {settings.location ? <li>{settings.location}</li> : null}
              {contacts.map((c) => (
                <li key={c.href}>
                  <a href={c.href} className="link-quiet">
                    {c.label}
                  </a>
                </li>
              ))}
            </ul>
            {settings.resumeUpdatedOn ? <p className="meta mt-3">Updated {formatPartialDate(settings.resumeUpdatedOn, 'long')}</p> : null}
          </header>

          <section aria-labelledby="r-exp" className="mt-8">
            <h2 id="r-exp" className="label mb-4">
              Experience
            </h2>
            <ol className="space-y-7">
              {real(experience).map((e) => (
                <li key={e.slug} className="break-inside-avoid">
                  <div className="flex flex-wrap items-baseline justify-between gap-x-4">
                    <h3 className="text-[1.125rem] font-semibold">{e.role}</h3>
                    <span className="mono text-[0.8125rem] text-muted">{formatRange(e.start, e.end)}</span>
                  </div>
                  <p className="text-[0.9375rem]">
                    {e.organization}
                    {e.location ? <span className="text-muted">, {e.location}</span> : null}
                  </p>
                  {e.summary ? <p className="mt-2 text-[0.9375rem] text-muted group-data-[compact=true]/resume:hidden">{e.summary}</p> : null}
                  {e.responsibilities.length || e.achievements.length ? (
                    <ul className="mt-2 list-disc space-y-1 pl-5 text-[0.9375rem] marker:text-muted group-data-[compact=true]/resume:hidden">
                      {[...e.achievements, ...e.responsibilities].map((r) => (
                        <li key={r}>{r}</li>
                      ))}
                    </ul>
                  ) : null}
                </li>
              ))}
            </ol>
          </section>

          <section aria-labelledby="r-edu" className="mt-10 break-inside-avoid">
            <h2 id="r-edu" className="label mb-4">
              Education
            </h2>
            <ol className="space-y-4">
              {real(education).map((e) => (
                <li key={e.slug}>
                  <div className="flex flex-wrap items-baseline justify-between gap-x-4">
                    <h3 className="text-[1.0625rem] font-semibold">{e.degree}</h3>
                    <span className="mono text-[0.8125rem] text-muted">{formatRange(e.start, e.end)}</span>
                  </div>
                  <p className="text-[0.9375rem]">
                    {e.institution}
                    {e.institutionDetail ? <span className="text-muted">, {e.institutionDetail}</span> : null}
                    {e.gpa ? <span className="text-muted">. GPA {e.gpa}</span> : null}
                  </p>
                </li>
              ))}
            </ol>
          </section>

          <section aria-labelledby="r-skills" className="mt-10 break-inside-avoid">
            <h2 id="r-skills" className="label mb-4">
              Skills
            </h2>
            <dl className="grid gap-x-6 gap-y-2 text-[0.9375rem] sm:grid-cols-[12rem_1fr]">
              {skills.map((d) => (
                <div key={d.slug} className="contents">
                  <dt className="font-semibold">{d.domain}</dt>
                  <dd className="text-muted">{d.skills.map((s) => s.name).join(', ')}</dd>
                </div>
              ))}
            </dl>
          </section>

          {projectsShown.length ? (
            <section aria-labelledby="r-proj" className="mt-10 break-inside-avoid group-data-[compact=true]/resume:hidden">
              <h2 id="r-proj" className="label mb-4">
                Selected projects
              </h2>
              <ul className="space-y-2 text-[0.9375rem]">
                {projectsShown.map((p) => (
                  <li key={p.slug}>
                    <span className="font-semibold">{p.title}</span>
                    <span className="text-muted">. {p.tagline}</span>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}

          {real(achievements).filter((a) => a.kind !== 'milestone').length ? (
            <section aria-labelledby="r-ach" className="mt-10 break-inside-avoid">
              <h2 id="r-ach" className="label mb-4">
                Certifications and awards
              </h2>
              <ul className="space-y-1.5 text-[0.9375rem]">
                {real(achievements)
                  .filter((a) => a.kind !== 'milestone')
                  .map((a) => (
                    <li key={a.slug}>
                      <span className="font-semibold">{a.title}</span>
                      <span className="text-muted">
                        , {a.issuer} ({formatPartialDate(a.date)})
                      </span>
                    </li>
                  ))}
              </ul>
            </section>
          ) : null}
        </article>
      </div>
    </div>
  );
}
