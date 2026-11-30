import type { Metadata } from 'next';
import Link from 'next/link';
import { Figures } from '@/components/ui/Figures';
import { JsonLd } from '@/components/ui/JsonLd';
import { PageHeader } from '@/components/ui/PageHeader';
import { Paragraphs } from '@/components/ui/Paragraphs';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { AiPath } from '@/components/work/AiPath';
import { CapabilityMap, type CapabilityDomain } from '@/components/work/CapabilityMap';
import { ResumeActions } from '@/components/work/ResumeActions';
import { aiPath } from '@/lib/ai-path';
import { getEducation, getExperience, getProjects, getSettings, getSkills } from '@/lib/content';
import { formatRange } from '@/lib/dates';
import { findEvidence } from '@/lib/evidence';
import { shortOrganization, shortRole } from '@/lib/journey';
import { breadcrumbJsonLd, pageMetadata } from '@/lib/seo';

export const metadata: Metadata = pageMetadata({
  title: 'Expertise: analytics, machine learning and AI',
  description:
    'The technical skills of Hrishikesh Kochale, data and AI analyst: SQL, Python, Power BI, ETL, machine learning, RAG and multi-agent LLM systems, with the roles and projects that prove them.',
  path: '/work',
});

/** Evidence that the analyst also leads: each line is a fact from a role or project. */
const LEADERSHIP = [
  { text: 'Owned end-to-end pursuit of $40M+ in active opportunities, leading client communications, solution demos and retention.', source: 'CITI', href: '/journey#citi-business-analyst' },
  { text: 'Project lead on the Twitter sentiment analysis at Illinois, which reached 96% classification accuracy.', source: 'Illinois', href: '/projects/twitter-sentiment-analysis' },
  { text: 'Coordinated delivery through Jira and Agile ceremonies, prioritizing scope by business value and technical feasibility.', source: 'Sandvik Coromant', href: '/journey#sandvik-business-analyst' },
  { text: 'Led a data cleaning initiative as an intern that reduced data-related errors by 20%.', source: 'Sandvik Coromant', href: '/journey#sandvik-business-analyst-intern' },
  { text: 'Founder of RespondQik, and concept and product lead for the Snout&About proof of concept.', source: 'Projects', href: '/projects' },
];

export default async function WorkPage() {
  const [settings, experience, education, skills, projects] = await Promise.all([
    getSettings(),
    getExperience(),
    getEducation(),
    getSkills(),
    getProjects(),
  ]);

  const sources = [
    ...experience.map((e) => ({
      label: `${shortRole(e.role)}, ${shortOrganization(e.organization)}`,
      href: `/journey#${e.slug}`,
      terms: [...e.skills, ...e.initiatives, ...e.responsibilities, ...e.achievements],
    })),
    ...projects.map((p) => ({ label: p.title, href: `/projects/${p.slug}`, terms: [...p.stack, ...p.pipeline, p.tagline ?? '', p.architecture ?? '', p.methodology ?? ''] })),
  ];
  const domains: CapabilityDomain[] = skills.map((d) => ({
    slug: d.slug,
    domain: d.domain,
    description: d.description,
    skills: d.skills.map((s) => ({ name: s.name, context: s.context, evidence: findEvidence(s.name, sources) })),
  }));

  const results = experience
    .filter((e) => e.headline?.value)
    .map((e) => ({ value: e.headline!.value!, label: e.headline!.label ?? '', source: shortOrganization(e.organization), href: `/journey#${e.slug}` }));
  const projectResults = projects.flatMap((p) =>
    p.metrics.filter((m) => m.value && !m.note).slice(0, 1).map((m) => ({ value: m.value, label: m.label, source: p.title, href: `/projects/${p.slug}` })),
  );

  return (
    <>
      <JsonLd data={breadcrumbJsonLd([{ name: 'Home', path: '/' }, { name: 'Expertise', path: '/work' }])} />
      <PageHeader
        world="professional"
        title="Analyst first. Ready to lead."
        lede="Five years of turning data into decisions, from production lines to language models. These are the tools I use every week, with the work that proves them."
        aside={<ResumeActions pdf={settings.resumePdf} linkedin={settings.linkedin} github={settings.github} />}
        art={<div className="measure-grid absolute inset-0 opacity-50" />}
      >
        <nav aria-label="On this page" className="mt-10 flex flex-wrap gap-x-6 gap-y-2 text-[0.9375rem]">
          <a href="#results" className="link-quiet">Results</a>
          <a href="#ai-path" className="link-quiet">AI path</a>
          <a href="#capabilities" className="link-quiet">Skills</a>
          <a href="#lead" className="link-quiet">Leadership</a>
          <a href="#education" className="link-quiet">Education</a>
        </nav>
      </PageHeader>

      <section aria-labelledby="results" className="section">
        <div className="wrap">
          <SectionHeading id="results" title="Results, in numbers" note="One headline figure per role and project. Every number links to where it came from." />
          <ul className="grid gap-x-[var(--gutter)] gap-y-12 border-t border-line pt-10 sm:grid-cols-2 lg:grid-cols-3">
            {[...results, ...projectResults].map((r) => (
              <li key={r.href}>
                <Link href={r.href} className="group block">
                  <p className="figure-num text-[clamp(3rem,5vw,4.5rem)] text-blue">{r.value}</p>
                  <p className="mt-3 max-w-[30ch] text-[1rem] leading-snug">{r.label}</p>
                  <p className="meta mt-2 transition-colors group-hover:text-fg">{r.source}</p>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section aria-labelledby="ai-path" className="section border-t border-line">
        <div className="wrap">
          <SectionHeading
            id="ai-path"
            title="How the AI work grew"
            note="Classical NLP, then machine learning, formal training, LLM systems in production, and products."
          />
          <AiPath steps={aiPath} />
        </div>
      </section>

      <section aria-labelledby="capabilities" className="section border-t border-line">
        <div className="wrap">
          <SectionHeading id="capabilities" title="The technical toolkit" note="Grouped by what the skills do together. Numbers show how many roles and projects use each one." />
          <CapabilityMap domains={domains} />
        </div>
      </section>

      <section aria-labelledby="lead" className="section border-t border-line">
        <div className="wrap grid-12 gap-y-10">
          <div className="col-span-12 lg:col-span-4">
            <h2 id="lead" className="h2">
              An analyst who will also lead.
            </h2>
            <p className="body-copy mt-6 text-fg/75">
              Analysis is the craft. When the work needs an owner, I take it: the client conversation, the demo, the delivery plan.
            </p>
          </div>
          <ol className="col-span-12 border-t border-line lg:col-span-7 lg:col-start-6">
            {LEADERSHIP.map((l) => (
              <li key={l.text} className="border-b border-line">
                <Link href={l.href} className="group grid gap-2 py-5 sm:grid-cols-[1fr_9rem] sm:gap-6">
                  <span className="text-[1.0625rem] leading-snug text-fg/85 transition-colors group-hover:text-fg">
                    <Figures text={l.text} />
                  </span>
                  <span className="meta sm:text-right">{l.source}</span>
                </Link>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section aria-labelledby="education" className="section border-t border-line">
        <div className="wrap">
          <SectionHeading
            id="education"
            title="Two master's degrees and an engineering foundation"
            note={
              <Link href="/journey" className="link">
                See them on the timeline
              </Link>
            }
          />
          <ul className="grid gap-x-[var(--gutter)] gap-y-12 md:grid-cols-3">
            {education.map((e) => (
              <li key={e.slug} className="border-t border-line pt-6">
                <p className="mono text-[0.8125rem] text-muted">{formatRange(e.start, e.end)}</p>
                {e.gpa ? (
                  <p className="mt-5 flex items-baseline gap-3">
                    <span className="figure-num text-[3.25rem]">{e.gpa}</span>
                    <span className="meta">GPA out of 4.0</span>
                  </p>
                ) : null}
                <h3 className="h3 mt-5">{e.degree}</h3>
                <p className="mt-2">{e.institution}</p>
                {e.institutionDetail ? <p className="meta mt-1">{e.institutionDetail}</p> : null}
                {e.story ? <p className="mt-4 text-[0.9375rem] text-fg/75">{e.story}</p> : null}
                {e.research ? <Paragraphs text={e.research} className="mt-4 text-[0.9375rem] text-fg/75" /> : null}
                {e.coursework.length ? (
                  <ul className="mt-5 flex flex-wrap gap-2" aria-label="Coursework">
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

      <section aria-label="Continue" className="border-t border-line" data-world="professional">
        <div className="wrap flex flex-wrap items-end justify-between gap-8 py-16">
          <div>
            <p className="meta">See the work itself</p>
            <Link href="/projects" className="h2 mt-2 block transition-colors hover:text-blue">
              Projects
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
