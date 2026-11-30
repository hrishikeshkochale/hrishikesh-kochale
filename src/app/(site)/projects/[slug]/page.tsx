import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Pipeline } from '@/components/projects/Pipeline';
import { CATEGORY_LABELS, StageMark } from '@/components/projects/ProjectRow';
import { JsonLd } from '@/components/ui/JsonLd';
import { Paragraphs } from '@/components/ui/Paragraphs';
import { SampleBadge } from '@/components/ui/SampleBadge';
import { getProject, getProjects, getSettings } from '@/lib/content';
import { breadcrumbJsonLd, creativeWorkJsonLd, pageMetadata } from '@/lib/seo';

type Params = { params: Promise<{ slug: string }> };

export async function generateStaticParams() {
  return (await getProjects()).map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params;
  const project = await getProject(slug);
  if (!project) return {};
  return pageMetadata({
    title: `${project.title}: case study`,
    description: project.tagline || project.overview?.slice(0, 160) || `${project.title}, a project by Hrishikesh Kochale.`,
    path: `/projects/${slug}`,
    type: 'article',
  });
}

const CONTEXT_LABELS: Record<string, string> = {
  personal: 'Personal project',
  professional: 'Professional project',
  academic: 'Academic project',
  entrepreneurial: 'Entrepreneurial project',
};

export default async function ProjectPage({ params }: Params) {
  const { slug } = await params;
  const [project, projects, settings] = await Promise.all([getProject(slug), getProjects(), getSettings()]);
  if (!project) notFound();

  type Block = { id: string; title: string; body?: string | null; capabilities?: readonly { name: string; detail: string }[] };
  const sections = (
    [
      { id: 'overview', title: 'Overview', body: project.overview },
      { id: 'problem', title: 'The problem', body: project.problem },
      { id: 'why', title: 'Why it matters', body: project.whyItMatters },
      { id: 'solution', title: 'The solution', body: project.solution },
      { id: 'capabilities', title: 'Core capabilities', capabilities: project.capabilities.filter((c) => c.name) },
      { id: 'audience', title: 'Who it is for', body: project.audience },
      { id: 'architecture', title: 'Technical architecture', body: project.architecture },
      { id: 'methodology', title: 'Methodology', body: project.methodology },
      { id: 'challenges', title: 'Challenges', body: project.challenges },
      { id: 'lessons', title: 'Lessons learned', body: project.lessons },
      { id: 'results', title: 'Results and impact', body: project.results },
    ] as Block[]
  ).filter((s) => (s.capabilities ? s.capabilities.length > 0 : Boolean(s.body?.trim())));

  const toc = [
    ...sections.map((s) => ({ id: s.id, title: s.title })),
    ...(project.stack.length ? [{ id: 'stack', title: 'Technology stack' }] : []),
    ...(project.embedUrl ? [{ id: 'demo', title: 'Live demonstration' }] : []),
    ...(project.gallery.length ? [{ id: 'gallery', title: 'Screenshots' }] : []),
    ...(project.roadmap.length ? [{ id: 'roadmap', title: 'Roadmap' }] : []),
  ];

  const index = projects.findIndex((p) => p.slug === slug);
  const next = projects[(index + 1) % projects.length];

  return (
    <article data-world="professional">
      <JsonLd
        data={[
          creativeWorkJsonLd({
            name: project.title,
            description: project.tagline || project.overview || project.title,
            path: `/projects/${slug}`,
            keywords: [...project.categories.map((c) => CATEGORY_LABELS[c] ?? c), ...project.stack],
            dateCreated: project.year ?? undefined,
            author: settings.name,
          }),
          breadcrumbJsonLd([
            { name: 'Home', path: '/' },
            { name: 'Projects', path: '/projects' },
            { name: project.title, path: `/projects/${slug}` },
          ]),
        ]}
      />

      <header className="border-b border-line pb-14 pt-[calc(var(--header-h)+clamp(2.5rem,6vw,5rem))]">
        <div className="wrap">
          <Link href="/projects" className="link meta text-[0.9375rem]">
            All projects
          </Link>
          <div className="grid-12 mt-8 gap-y-10">
            <div className="col-span-12 lg:col-span-8">
              <h1 className="display text-[clamp(2.75rem,6.4vw,6.5rem)]">
                {project.title} <SampleBadge show={project.sample} />
              </h1>
              {project.tagline ? <p className="lede mt-8 max-w-[34ch]">{project.tagline}</p> : null}
            </div>
            <dl className="col-span-12 grid grid-cols-2 gap-x-6 gap-y-5 self-end text-[0.9375rem] lg:col-span-4 lg:border-l lg:border-line lg:pl-6">
              {project.role ? (
                <div className="col-span-2">
                  <dt className="meta">Role</dt>
                  <dd className="mt-1">{project.role}</dd>
                </div>
              ) : null}
              {project.stage !== 'none' ? (
                <div>
                  <dt className="meta">Stage</dt>
                  <dd className="mt-1">
                    <StageMark stage={project.stage} />
                  </dd>
                </div>
              ) : null}
              {project.year ? (
                <div>
                  <dt className="meta">Year</dt>
                  <dd className="mono mt-1">{project.year}</dd>
                </div>
              ) : null}
              {project.context !== 'none' ? (
                <div className="col-span-2">
                  <dt className="meta">Context</dt>
                  <dd className="mt-1">{CONTEXT_LABELS[project.context]}</dd>
                </div>
              ) : null}
              <div className="col-span-2">
                <dt className="sr-only">Categories</dt>
                <dd className="flex flex-wrap gap-2">
                  {project.categories.map((c) => (
                    <span key={c} className="tag">
                      {CATEGORY_LABELS[c] ?? c}
                    </span>
                  ))}
                </dd>
              </div>
              {project.repoUrl || project.demoUrl ? (
                <div className="col-span-2 flex flex-wrap gap-3 pt-2">
                  {project.demoUrl ? (
                    <a href={project.demoUrl} className="btn btn-solid" target="_blank" rel="noopener">
                      Open the live demo
                    </a>
                  ) : null}
                  {project.repoUrl ? (
                    <a href={project.repoUrl} className="btn" target="_blank" rel="noopener">
                      View on GitHub
                    </a>
                  ) : null}
                </div>
              ) : null}
            </dl>
          </div>
        </div>
      </header>

      {project.cover ? (
        <div className="wrap">
          <div className="relative mt-[var(--gutter)] aspect-[21/9] overflow-hidden rounded-[4px] border border-line">
            <Image src={project.cover} alt={`${project.title} cover`} fill className="object-cover" sizes="100vw" priority />
          </div>
        </div>
      ) : null}

      {project.pipeline.length || project.metrics.length ? (
        <section aria-label={`${project.title} at a glance`} className="border-b border-line py-[clamp(2.5rem,5vw,4rem)]">
          <div className="wrap space-y-12">
            {project.pipeline.length ? (
              <div>
                <h2 className="label mb-4">How it works</h2>
                <Pipeline steps={project.pipeline} variant="diagram" label={`How ${project.title} works`} />
              </div>
            ) : null}
            {project.metrics.length ? (
              <div>
                <h2 className="label mb-4">{project.metrics.some((m) => m.note) ? 'Key figures and targets' : 'Key figures'}</h2>
                <ul className="grid gap-x-[var(--gutter)] gap-y-8 border-t border-line pt-6 sm:grid-cols-2 lg:grid-cols-4">
                  {project.metrics.map((m) => (
                    <li key={`${m.value}-${m.label}`}>
                      <span className="figure-num block text-[clamp(2.5rem,4vw,3.5rem)] text-blue">{m.value}</span>
                      <span className="mt-2 block max-w-[26ch] text-[0.9375rem] leading-snug">{m.label}</span>
                      {m.note ? <span className="tag mt-3">{m.note}</span> : null}
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
          </div>
        </section>
      ) : null}

      <div className="wrap grid-12 gap-y-12 py-[clamp(4rem,8vw,7rem)]">
        {toc.length > 2 ? (
          <nav aria-label="Case study sections" className="col-span-12 hidden lg:col-span-3 lg:block">
            <ol className="sticky top-[calc(var(--header-h)+2rem)] space-y-2 text-[0.9375rem]">
              {toc.map((t, i) => (
                <li key={t.id} className="flex gap-3">
                  <span className="mono w-6 text-[0.75rem] leading-6 text-muted">{String(i + 1).padStart(2, '0')}</span>
                  <a href={`#${t.id}`} className="link-quiet text-muted hover:text-fg">
                    {t.title}
                  </a>
                </li>
              ))}
            </ol>
          </nav>
        ) : null}

        <div className={`col-span-12 ${toc.length > 2 ? 'lg:col-span-8 lg:col-start-5' : 'lg:col-span-8'}`}>
          {!project.overview ? (
            <div className="border border-dashed p-8" style={{ borderColor: 'var(--line-strong)' }}>
              <p className="h4">Case study in preparation</p>
              <p className="meta mt-2 max-w-[52ch] text-[0.9375rem]">
                The full write-up for {project.title} is being prepared. For details now, ask the assistant or{' '}
                <Link href="/contact?topic=project" className="link text-fg">
                  get in touch
                </Link>
                .
              </p>
            </div>
          ) : null}

          {sections.map((s) => (
            <section key={s.id} id={s.id} aria-labelledby={`${s.id}-title`} className="mb-16 scroll-mt-[calc(var(--header-h)+2rem)]">
              <h2 id={`${s.id}-title`} className="h3 mb-5">
                {s.title}
              </h2>
              {s.capabilities ? (
                <ul className="grid gap-x-[var(--gutter)] gap-y-6 sm:grid-cols-2">
                  {s.capabilities.map((c) => (
                    <li key={c.name} className="border-t border-line pt-4">
                      <h3 className="text-[1.0625rem] font-semibold tracking-[-0.01em]">{c.name}</h3>
                      <p className="mt-1.5 text-[0.9375rem] leading-relaxed text-fg/75">{c.detail}</p>
                    </li>
                  ))}
                </ul>
              ) : (
                <Paragraphs text={s.body ?? ''} className="prose" />
              )}
            </section>
          ))}

          {project.stack.length ? (
            <section id="stack" aria-labelledby="stack-title" className="mb-16 scroll-mt-[calc(var(--header-h)+2rem)]">
              <h2 id="stack-title" className="h3 mb-5">
                Technology stack
              </h2>
              <ul className="flex flex-wrap gap-2">
                {project.stack.map((s) => (
                  <li key={s} className="mono rounded-[3px] border border-line px-3 py-1.5 text-[0.8125rem]">
                    {s}
                  </li>
                ))}
              </ul>
            </section>
          ) : null}

          {project.embedUrl ? (
            <section id="demo" aria-labelledby="demo-title" className="mb-16 scroll-mt-[calc(var(--header-h)+2rem)]">
              <h2 id="demo-title" className="h3 mb-5">
                Live demonstration
              </h2>
              <div className="relative aspect-[16/10] overflow-hidden border border-line bg-raised">
                <iframe
                  src={project.embedUrl}
                  title={`${project.title} live demonstration`}
                  loading="lazy"
                  className="absolute inset-0 h-full w-full"
                  sandbox="allow-scripts allow-same-origin allow-popups allow-forms"
                  referrerPolicy="no-referrer"
                />
              </div>
            </section>
          ) : null}

          {project.gallery.length ? (
            <section id="gallery" aria-labelledby="gallery-title" className="mb-16 scroll-mt-[calc(var(--header-h)+2rem)]">
              <h2 id="gallery-title" className="h3 mb-5">
                Screenshots and demonstrations
              </h2>
              <div className="grid gap-6 sm:grid-cols-2">
                {project.gallery.map((g, i) =>
                  g.image ? (
                    <figure key={`${g.image}-${i}`} className={i === 0 ? 'sm:col-span-2' : ''}>
                      <div className="relative aspect-[16/10] overflow-hidden border border-line">
                        <Image src={g.image} alt={g.caption || `${project.title} screenshot`} fill className="object-cover" sizes="(min-width: 1024px) 60vw, 100vw" />
                      </div>
                      {g.caption ? <figcaption className="meta mt-2">{g.caption}</figcaption> : null}
                    </figure>
                  ) : null,
                )}
              </div>
            </section>
          ) : null}

          {project.roadmap.length ? (
            <section id="roadmap" aria-labelledby="roadmap-title" className="mb-16 scroll-mt-[calc(var(--header-h)+2rem)]">
              <h2 id="roadmap-title" className="h3 mb-5">
                Future development roadmap
              </h2>
              <ol className="border-t border-line">
                {project.roadmap.map((r) => (
                  <li key={r.item} className="flex items-baseline gap-4 border-b border-line py-4">
                    <span
                      aria-hidden="true"
                      className={`h-2.5 w-2.5 shrink-0 translate-y-[1px] border ${r.done ? 'border-blue bg-blue' : 'border-[var(--line-strong)]'}`}
                    />
                    <span className={r.done ? 'text-muted line-through' : ''}>{r.item}</span>
                    <span className="sr-only">{r.done ? '(done)' : '(planned)'}</span>
                  </li>
                ))}
              </ol>
            </section>
          ) : null}
        </div>
      </div>

      {next && next.slug !== slug ? (
        <nav aria-label="Next project" className="border-t border-line">
          <Link href={`/projects/${next.slug}`} className="wrap group flex flex-wrap items-baseline justify-between gap-4 py-16">
            <span className="meta">Next project</span>
            <span className="h1 transition-colors group-hover:text-blue">{next.title}</span>
          </Link>
        </nav>
      ) : null}
    </article>
  );
}
