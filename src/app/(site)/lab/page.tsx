import type { Metadata } from 'next';
import Link from 'next/link';
import { ProjectIndex } from '@/components/lab/ProjectIndex';
import { StageMark } from '@/components/lab/ProjectRow';
import { JsonLd } from '@/components/ui/JsonLd';
import { PageHeader } from '@/components/ui/PageHeader';
import { SampleBadge } from '@/components/ui/SampleBadge';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { getNow, getProjects } from '@/lib/content';
import { formatPartialDate } from '@/lib/dates';
import { breadcrumbJsonLd, pageMetadata } from '@/lib/seo';

export const metadata: Metadata = pageMetadata({
  title: 'The Innovation Lab',
  description: 'Projects by Hrishikesh Kochale across AI, data analytics, automation, research and business strategy, including RespondQik.',
  path: '/lab',
});

export default async function LabPage() {
  const [projects, now] = await Promise.all([getProjects(), getNow()]);
  const building = projects.filter((p) => p.stage === 'building' || p.stage === 'concept');
  const experiments = now?.experiments ?? [];

  return (
    <>
      <JsonLd data={breadcrumbJsonLd([{ name: 'Home', path: '/' }, { name: 'Innovation Lab', path: '/lab' }])} />
      <PageHeader
        world="professional"
        title={<>The Innovation Lab.</>}
        lede="Products, analyses and experiments. Each one starts with a question worth answering and ends with something that can be used."
        aside={
          <dl className="space-y-4 text-[0.9375rem]">
            <div>
              <dt className="meta">Projects</dt>
              <dd className="mono mt-1 text-[1.5rem]">{projects.length}</dd>
            </div>
            <div>
              <dt className="meta">In progress</dt>
              <dd className="mono mt-1 text-[1.5rem]">{building.length}</dd>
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
              title="Currently building"
              note={now ? `Work in progress, experiments and future concepts. Updated ${formatPartialDate(now.updatedOn, 'long')}.` : undefined}
            />
            <div className="grid gap-x-[var(--gutter)] gap-y-10 md:grid-cols-2">
              {building.map((p) => (
                <Link key={p.slug} href={`/lab/${p.slug}`} className="group relative block border border-line p-8 transition-colors hover:border-blue">
                  <div className="flex items-center justify-between gap-4">
                    <StageMark stage={p.stage} />
                    <SampleBadge show={p.sample} />
                  </div>
                  <h3 className="h2 mt-6 transition-colors group-hover:text-blue">{p.title}</h3>
                  {p.tagline ? <p className="mt-3 max-w-[48ch] text-muted">{p.tagline}</p> : null}
                  {p.roadmap.length ? (
                    <div className="mt-8">
                      <p className="label mb-3">Next on the roadmap</p>
                      <ul className="space-y-1.5 text-[0.9375rem]">
                        {p.roadmap
                          .filter((r) => !r.done)
                          .slice(0, 3)
                          .map((r) => (
                            <li key={r.item} className="flex gap-3">
                              <span aria-hidden="true" className="mt-[0.6em] h-px w-3 shrink-0 bg-blue" />
                              {r.item}
                            </li>
                          ))}
                      </ul>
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

      <section aria-labelledby="all-projects" className="section border-t border-line">
        <div className="wrap">
          <SectionHeading id="all-projects" title="Every project" note="Filter by what the project is about." />
          <ProjectIndex
            projects={projects.map((p) => ({
              slug: p.slug,
              title: p.title,
              tagline: p.tagline,
              year: p.year,
              stage: p.stage,
              categories: p.categories,
              sample: p.sample,
              context: p.context,
              hasCaseStudy: Boolean(p.overview),
            }))}
          />
        </div>
      </section>
    </>
  );
}
