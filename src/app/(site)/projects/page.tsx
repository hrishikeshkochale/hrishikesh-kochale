import type { Metadata } from 'next';
import Link from 'next/link';
import { Pipeline } from '@/components/projects/Pipeline';
import { ProjectRow, StageMark } from '@/components/projects/ProjectRow';
import { JsonLd } from '@/components/ui/JsonLd';
import { PageHeader } from '@/components/ui/PageHeader';
import { SampleBadge } from '@/components/ui/SampleBadge';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { getNow, getProjects } from '@/lib/content';
import { formatPartialDate } from '@/lib/dates';
import { breadcrumbJsonLd, pageMetadata } from '@/lib/seo';

export const metadata: Metadata = pageMetadata({
  title: 'Projects',
  description:
    'Projects by Hrishikesh Kochale: RespondQik, ProcureIQ and Snout&About, an MLB prediction model built with XGBoost, and an NLP sentiment classifier.',
  path: '/projects',
});

export default async function ProjectsPage() {
  const [projects, now] = await Promise.all([getProjects(), getNow()]);
  const building = projects.filter((p) => p.categories.includes('product'));
  const others = projects.filter((p) => !p.categories.includes('product'));
  const experiments = now?.experiments ?? [];

  return (
    <>
      <JsonLd data={breadcrumbJsonLd([{ name: 'Home', path: '/' }, { name: 'Projects', path: '/projects' }])} />
      <PageHeader
        world="professional"
        title="Products, models and experiments."
        lede="Three products of my own, a machine learning model tested against the market, and the NLP project where the AI work started. Each one shows how it works, step by step."
        aside={
          <dl className="space-y-4 text-[0.9375rem]">
            <div>
              <dt className="meta">Projects</dt>
              <dd className="figure-num mt-1 text-[2rem]">{projects.length}</dd>
            </div>
            <div>
              <dt className="meta">Products in progress</dt>
              <dd className="figure-num mt-1 text-[2rem]">{building.length}</dd>
            </div>
          </dl>
        }
        art={<div className="measure-grid absolute inset-0 opacity-60" />}
      />

      {building.length || experiments.length ? (
        <section aria-labelledby="building" className="section" data-world="professional">
          <div className="wrap">
            <SectionHeading
              id="building"
              title="Products I am building"
              note={now ? `Updated ${formatPartialDate(now.updatedOn, 'long')}.` : undefined}
            />
            <div className="grid gap-x-[var(--gutter)] gap-y-[var(--gutter)] md:grid-cols-2 lg:grid-cols-3">
              {building.map((p) => (
                <Link key={p.slug} href={`/projects/${p.slug}`} className="group relative flex flex-col rounded-[4px] border border-line p-7 transition-colors hover:border-blue">
                  <div className="flex items-center justify-between gap-4">
                    <StageMark stage={p.stage} />
                    <SampleBadge show={p.sample} />
                  </div>
                  <h3 className="h2 mt-5 transition-colors group-hover:text-blue">{p.title}</h3>
                  {p.tagline ? <p className="mt-3 max-w-[48ch] text-fg/75">{p.tagline}</p> : null}
                  {p.pipeline.length ? (
                    <div className="mt-6">
                      <Pipeline steps={p.pipeline} label={`How ${p.title} works`} />
                    </div>
                  ) : null}
                </Link>
              ))}
              {experiments.length ? (
                <div className="border border-dashed p-8" style={{ borderColor: 'var(--line-strong)' }}>
                  <p className="label">Experiments and future concepts</p>
                  <ul className="mt-5 space-y-3 font-serif text-[1.375rem] leading-snug">
                    {experiments.map((e) => (
                      <li key={e}>{e}</li>
                    ))}
                  </ul>
                </div>
              ) : null}
            </div>
          </div>
        </section>
      ) : null}

      {others.length ? (
        <section aria-labelledby="models" className="section border-t border-line">
          <div className="wrap">
            <SectionHeading id="models" title="Models and analysis" note="Machine learning and NLP, validated before they were trusted." />
            <ul className="border-t border-line">
              {others.map((p) => (
                <ProjectRow key={p.slug} project={p} size="medium" />
              ))}
            </ul>
          </div>
        </section>
      ) : null}
    </>
  );
}
