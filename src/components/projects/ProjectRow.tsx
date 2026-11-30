import Link from 'next/link';
import { SampleBadge } from '@/components/ui/SampleBadge';
import { Pipeline } from './Pipeline';

export const CATEGORY_LABELS: Record<string, string> = {
  ai: 'AI',
  ml: 'Machine learning',
  analytics: 'Data analytics',
  automation: 'Automation',
  product: 'Product',
  research: 'Research',
  strategy: 'Business strategy',
  experimental: 'Experimental',
};

export const STAGE_LABELS: Record<string, string> = {
  concept: 'Concept',
  poc: 'Proof of concept',
  building: 'Building',
  testing: 'In data testing',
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
  pipeline?: readonly string[];
  sample?: boolean;
};

export function StageMark({ stage }: { stage?: string | null }) {
  if (!stage || stage === 'none') return null;
  return (
    <span className="inline-flex items-center gap-2 text-[0.8125rem] text-muted">
      <span
        aria-hidden="true"
        className={`h-1.5 w-1.5 rounded-full ${
          stage === 'building' || stage === 'testing' ? 'pulse bg-blue' : stage === 'live' ? 'bg-blue' : stage === 'poc' || stage === 'concept' ? 'bg-gold' : 'bg-[var(--fg-muted)]'
        }`}
      />
      {STAGE_LABELS[stage] ?? stage}
    </span>
  );
}

/** A row rather than a card: title, line, the flow of the work, categories and stage. */
export function ProjectRow({ project, size = 'large' }: { project: ProjectSummary; size?: 'large' | 'medium' }) {
  return (
    <li className="border-b border-line">
      <Link href={`/projects/${project.slug}`} className="group grid-12 gap-y-4 py-8 md:py-10" data-world="professional">
        <div className="col-span-12 md:col-span-8">
          <h3
            className={`font-semibold leading-[1.02] tracking-[-0.035em] [font-stretch:110%] transition-colors group-hover:text-blue ${
              size === 'large' ? 'text-[clamp(1.875rem,3.8vw,3.25rem)]' : 'text-[clamp(1.5rem,2.6vw,2.25rem)]'
            }`}
          >
            {project.title} <SampleBadge show={project.sample} />
          </h3>
          {project.tagline ? <p className="mt-3 max-w-[60ch] text-fg/75">{project.tagline}</p> : null}
          {project.pipeline?.length ? (
            <div className="mt-5">
              <Pipeline steps={project.pipeline} label={`How ${project.title} works`} />
            </div>
          ) : null}
        </div>
        <div className="col-span-12 flex flex-wrap content-start items-center gap-2 md:col-span-2 md:pt-3">
          {project.categories.map((c) => (
            <span key={c} className="tag">
              {CATEGORY_LABELS[c] ?? c}
            </span>
          ))}
        </div>
        <div className="col-span-12 flex items-center gap-4 md:col-span-2 md:flex-col md:items-end md:pt-3">
          <StageMark stage={project.stage} />
          {project.year ? <span className="mono text-[0.8125rem] text-muted">{project.year}</span> : null}
        </div>
      </Link>
    </li>
  );
}
