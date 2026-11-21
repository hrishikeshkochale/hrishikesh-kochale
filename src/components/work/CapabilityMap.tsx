'use client';

import Link from 'next/link';
import { useState } from 'react';

export type CapabilityDomain = {
  slug: string;
  domain: string;
  description?: string | null;
  skills: { name: string; context?: string | null; evidence: { label: string; href: string }[] }[];
};

/**
 * Skills grouped by domain, without proficiency bars. Choosing a skill shows
 * where it is used, with links to the evidence on the site.
 */
export function CapabilityMap({ domains }: { domains: CapabilityDomain[] }) {
  const first = domains[0]?.skills[0];
  const [selected, setSelected] = useState<{ domain: string; skill: string } | null>(
    first ? { domain: domains[0].slug, skill: first.name } : null,
  );
  const active = selected ? domains.find((d) => d.slug === selected.domain)?.skills.find((s) => s.name === selected.skill) : null;
  const activeDomain = selected ? domains.find((d) => d.slug === selected.domain) : null;

  return (
    <div className="grid-12 gap-y-12" data-world="professional">
      <div className="col-span-12 grid gap-x-[var(--gutter)] gap-y-10 sm:grid-cols-2 lg:col-span-8">
        {domains.map((d) => (
          <div key={d.slug} className="border-t border-line pt-5">
            <h3 className="h4">{d.domain}</h3>
            {d.description ? <p className="meta mt-2 max-w-[40ch] text-[0.875rem]">{d.description}</p> : null}
            <ul className="mt-5 flex flex-wrap gap-2">
              {d.skills.map((s) => {
                const isActive = selected?.skill === s.name && selected.domain === d.slug;
                return (
                  <li key={s.name}>
                    <button
                      type="button"
                      aria-pressed={isActive}
                      onClick={() => setSelected({ domain: d.slug, skill: s.name })}
                      className={`border px-3 py-1.5 text-[0.9375rem] transition-colors ${
                        isActive ? 'border-blue bg-blue text-[var(--obsidian)]' : 'border-line hover:border-blue hover:text-blue'
                      }`}
                      style={{ borderRadius: 2 }}
                    >
                      {s.name}
                      {s.evidence.length ? (
                        <span className={`mono ml-2 text-[0.75rem] ${isActive ? 'opacity-70' : 'text-muted'}`}>{s.evidence.length}</span>
                      ) : null}
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </div>

      <aside className="col-span-12 lg:col-span-4 lg:pl-8" aria-live="polite">
        <div className="sticky top-[calc(var(--header-h)+1.5rem)] border border-line p-6">
          {active && activeDomain ? (
            <>
              <p className="meta">{activeDomain.domain}</p>
              <p className="h3 mt-2 text-blue">{active.name}</p>
              {active.context ? <p className="mt-4 text-[1rem]">{active.context}</p> : null}
              <div className="mt-6 border-t border-line pt-4">
                <p className="label mb-2">Shows up in</p>
                {active.evidence.length ? (
                  <ul className="space-y-1.5 text-[0.9375rem]">
                    {active.evidence.map((e) => (
                      <li key={e.href + e.label}>
                        <Link href={e.href} className="link">
                          {e.label}
                        </Link>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="meta text-[0.875rem]">No role or project on the site lists this skill yet.</p>
                )}
              </div>
            </>
          ) : (
            <p className="meta">Choose a skill to see where it is used.</p>
          )}
        </div>
      </aside>
    </div>
  );
}
