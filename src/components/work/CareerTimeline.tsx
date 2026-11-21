'use client';

import { useState } from 'react';
import { SampleBadge } from '@/components/ui/SampleBadge';

export const FOCUS_LABELS: Record<string, string> = {
  'market-research': 'Market research',
  'bd-strategy': 'Business development strategy',
  govtech: 'Government technology',
  analytics: 'Data analytics',
  bi: 'Business intelligence',
  'competitive-intel': 'Competitive intelligence',
  automation: 'Intelligent automation',
  'project-management': 'Project management',
  'business-analysis': 'Business analysis',
};

export type Role = {
  slug: string;
  role: string;
  organization: string;
  organizationNote?: string | null;
  location?: string | null;
  range: string;
  current: boolean;
  chapter?: string | null;
  summary?: string | null;
  story?: string | null;
  responsibilities: readonly string[];
  achievements: readonly string[];
  initiatives: readonly string[];
  skills: readonly string[];
  focus: readonly string[];
  sample?: boolean;
};

/** The career as chapters on a rail. Focus areas highlight the roles where each one was practised. */
export function CareerTimeline({ roles }: { roles: Role[] }) {
  const [open, setOpen] = useState<Set<string>>(() => new Set(roles.slice(0, 1).map((r) => r.slug)));
  const [focus, setFocus] = useState<string | null>(null);
  const focusAreas = Object.keys(FOCUS_LABELS).filter((f) => roles.some((r) => r.focus.includes(f)));

  const toggle = (slug: string) =>
    setOpen((prev) => {
      const next = new Set(prev);
      if (next.has(slug)) next.delete(slug);
      else next.add(slug);
      return next;
    });

  return (
    <div data-world="professional">
      <div className="mb-10 flex flex-wrap gap-2" role="group" aria-label="Highlight roles by focus area">
        {focusAreas.map((f) => (
          <button key={f} type="button" className="tag cursor-pointer" aria-pressed={focus === f} onClick={() => setFocus(focus === f ? null : f)}>
            {FOCUS_LABELS[f]}
          </button>
        ))}
      </div>

      <ol className="relative border-l border-line pl-0">
        {roles.map((r) => {
          const isOpen = open.has(r.slug);
          const dim = focus !== null && !r.focus.includes(focus);
          const hasDetail = r.story || r.responsibilities.length || r.initiatives.length || r.achievements.length || r.skills.length;
          return (
            <li key={r.slug} className={`relative pb-14 pl-8 transition-opacity md:pl-12 ${dim ? 'opacity-30' : 'opacity-100'}`}>
              <span
                aria-hidden="true"
                className={`absolute -left-[5px] top-2 h-[9px] w-[9px] rounded-full border ${r.current ? 'border-blue bg-blue' : 'border-[var(--line-strong)] bg-bg'}`}
              />
              <div className="grid-12 gap-y-2">
                <p className="mono col-span-12 text-[0.8125rem] text-muted md:col-span-3">{r.range}</p>
                <div className="col-span-12 md:col-span-9">
                  {r.chapter ? <p className="person font-serif text-[1.0625rem] text-muted">{r.chapter}</p> : null}
                  <h3 className="h3 mt-1">
                    {r.role} <SampleBadge show={r.sample} />
                  </h3>
                  <p className="mt-1 text-[1.0625rem]">
                    {r.organization}
                    {r.location ? <span className="text-muted">, {r.location}</span> : null}
                  </p>
                  {r.organizationNote ? <p className="meta mt-1">{r.organizationNote}</p> : null}
                  {r.summary ? <p className="body-copy mt-5 text-muted">{r.summary}</p> : null}

                  {hasDetail ? (
                    <button
                      type="button"
                      className="link mt-5 text-[0.9375rem]"
                      aria-expanded={isOpen}
                      aria-controls={`role-${r.slug}`}
                      onClick={() => toggle(r.slug)}
                    >
                      {isOpen ? 'Show less' : 'Responsibilities, initiatives and skills'}
                    </button>
                  ) : null}

                  <div id={`role-${r.slug}`} hidden={!isOpen || !hasDetail} className="mt-8 grid gap-10 lg:grid-cols-2">
                    {r.story ? <p className="person font-serif text-[1.25rem] leading-snug lg:col-span-2">{r.story}</p> : null}
                    {r.responsibilities.length ? (
                      <div>
                        <h4 className="label mb-3">Responsibilities</h4>
                        <ul className="space-y-2.5 text-[0.9375rem]">
                          {r.responsibilities.map((x) => (
                            <li key={x} className="flex gap-3">
                              <span aria-hidden="true" className="mt-[0.6em] h-px w-3 shrink-0 bg-blue" />
                              {x}
                            </li>
                          ))}
                        </ul>
                      </div>
                    ) : null}
                    <div className="space-y-8">
                      {r.achievements.length ? (
                        <div>
                          <h4 className="label mb-3">Impact</h4>
                          <ul className="space-y-2.5 text-[0.9375rem]">
                            {r.achievements.map((x) => (
                              <li key={x}>{x}</li>
                            ))}
                          </ul>
                        </div>
                      ) : null}
                      {r.initiatives.length ? (
                        <div>
                          <h4 className="label mb-3">Initiatives</h4>
                          <ul className="space-y-2.5 text-[0.9375rem]">
                            {r.initiatives.map((x) => (
                              <li key={x}>{x}</li>
                            ))}
                          </ul>
                        </div>
                      ) : null}
                      {r.skills.length ? (
                        <div>
                          <h4 className="label mb-3">Skills developed</h4>
                          <ul className="flex flex-wrap gap-2">
                            {r.skills.map((x) => (
                              <li key={x} className="tag">
                                {x}
                              </li>
                            ))}
                          </ul>
                        </div>
                      ) : null}
                    </div>
                  </div>
                </div>
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
