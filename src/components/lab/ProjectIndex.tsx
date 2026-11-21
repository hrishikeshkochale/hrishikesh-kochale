'use client';

import { useEffect, useMemo, useState } from 'react';
import { CATEGORY_LABELS, ProjectRow, type ProjectSummary } from './ProjectRow';

const CONTEXT_LABELS: Record<string, string> = {
  personal: 'Personal',
  professional: 'Professional',
  academic: 'Academic',
  entrepreneurial: 'Entrepreneurial',
};

export function ProjectIndex({ projects }: { projects: (ProjectSummary & { context?: string | null })[] }) {
  const [category, setCategory] = useState<string>('all');

  useEffect(() => {
    const c = new URLSearchParams(window.location.search).get('category');
    // Restores a shared filter link after mount.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (c && CATEGORY_LABELS[c]) setCategory(c);
  }, []);

  const choose = (c: string) => {
    setCategory(c);
    const url = new URL(window.location.href);
    if (c === 'all') url.searchParams.delete('category');
    else url.searchParams.set('category', c);
    window.history.replaceState(null, '', url.toString());
  };

  const counts = useMemo(() => {
    const m: Record<string, number> = {};
    for (const p of projects) for (const c of p.categories) m[c] = (m[c] ?? 0) + 1;
    return m;
  }, [projects]);

  const shown = category === 'all' ? projects : projects.filter((p) => p.categories.includes(category));

  return (
    <div>
      <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Filter projects by category">
        <button type="button" className="tag cursor-pointer" aria-pressed={category === 'all'} onClick={() => choose('all')}>
          All <span className="mono">{projects.length}</span>
        </button>
        {Object.entries(CATEGORY_LABELS).map(([value, label]) => (
          <button
            key={value}
            type="button"
            className="tag cursor-pointer disabled:opacity-40"
            aria-pressed={category === value}
            disabled={!counts[value]}
            onClick={() => choose(value)}
          >
            {label} <span className="mono">{counts[value] ?? 0}</span>
          </button>
        ))}
      </div>
      <p className="meta mt-4" aria-live="polite">
        {shown.length} {shown.length === 1 ? 'project' : 'projects'}
        {category !== 'all' ? ` in ${CATEGORY_LABELS[category]}` : ''}
      </p>
      <ul className="mt-8 border-t border-line">
        {shown.map((p) => (
          <ProjectRow key={p.slug} project={p} size="medium" />
        ))}
      </ul>
      {projects.some((p) => p.context && p.context !== 'none') ? (
        <p className="meta mt-6">
          Contexts:{' '}
          {[...new Set(projects.map((p) => p.context).filter((c): c is string => Boolean(c) && c !== 'none'))]
            .map((c) => CONTEXT_LABELS[c] ?? c)
            .join(', ')}
          .
        </p>
      ) : null}
    </div>
  );
}
