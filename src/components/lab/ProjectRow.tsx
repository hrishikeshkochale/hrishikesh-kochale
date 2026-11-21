import Link from 'next/link';
import { SampleBadge } from '@/components/ui/SampleBadge';

export const CATEGORY_LABELS: Record<string, string> = {
  ai: 'AI',
  analytics: 'Data analytics',
  automation: 'Automation',
  research: 'Research',
  strategy: 'Business strategy',
  experimental: 'Experimental',
};

export const STAGE_LABELS: Record<string, string> = {
  concept: 'Concept',
  building: 'Building',
  live: 'Live',
  completed: 'Completed',
};

export type ProjectSummary = {
  slug: string;
  title: string;
  tagline?: string | null;
  year?: string | null;
  stage?: string | null;
  categories: readonly string[];
  sample?: boolean;
  hasCaseStudy: boolean;
};

export function StageMark({ stage }: { stage?: string | null }) {
  if (!stage || stage === 'none') return null;
  return (
    <span className="inline-flex items-center gap-2 text-[0.8125rem] text-muted">
      <span
        aria-hidden="true"
        className={`h-1.5 w-1.5 rounded-full ${stage === 'building' ? 'pulse bg-blue' : stage === 'live' ? 'bg-blue' : 'bg-[var(--fg-muted)]'}`}
      />
      {STAGE_LABELS[stage] ?? stage}
    </span>
  );
}

/** An editorial row rather than a card: title, line, categories, stage. */
export function ProjectRow({ project, size = 'large' }: { project: ProjectSummary; size?: 'large' | 'medium' }) {
  return (
    <li className="border-b border-line">
      <Link href={`/lab/${project.slug}`} className="group grid-12 gap-y-3 py-8 md:py-10" data-world="professional">
        <div className="col-span-12 md:col-span-7">
          <h3
            className={`font-serif font-light leading-[1.02] tracking-[-0.02em] transition-colors group-hover:text-blue ${
              size === 'large' ? 'text-[clamp(2rem,4.4vw,3.75rem)]' : 'text-[clamp(1.625rem,3vw,2.5rem)]'
            }`}
          >
            {project.title}
          </h3>
          {project.tagline ? <p className="mt-3 max-w-[52ch] text-muted">{project.tagline}</p> : null}
        </div>
        <div className="col-span-12 flex flex-wrap content-start items-center gap-2 md:col-span-3 md:pt-3">
          {project.categories.map((c) => (
            <span key={c} className="tag">
              {CATEGORY_LABELS[c] ?? c}
            </span>
          ))}
          <SampleBadge show={project.sample} />
        </div>
        <div className="col-span-12 flex items-center gap-4 md:col-span-2 md:flex-col md:items-end md:pt-3">
          <StageMark stage={project.stage} />
          {project.year ? <span className="mono text-[0.8125rem] text-muted">{project.year}</span> : null}
          {!project.hasCaseStudy ? <span className="meta">Case study in preparation</span> : null}
        </div>
      </Link>
    </li>
  );
}
