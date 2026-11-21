'use client';

import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import { SampleBadge } from '@/components/ui/SampleBadge';
import { formatPartialDate } from '@/lib/dates';
import { ARTICLE_CATEGORIES } from '@/lib/journal';

export type ArticleSummary = {
  slug: string;
  title: string;
  excerpt: string;
  category: string;
  tags: string[];
  publishedOn: string;
  minutes: number;
  text: string;
  sample?: boolean;
  featured?: boolean;
};

const CATEGORY_LABELS = ARTICLE_CATEGORIES;

function matches(a: ArticleSummary, q: string) {
  if (!q) return true;
  const hay = `${a.title} ${a.excerpt} ${a.tags.join(' ')} ${CATEGORY_LABELS[a.category] ?? ''} ${a.text}`.toLowerCase();
  return q
    .toLowerCase()
    .split(/\s+/)
    .filter(Boolean)
    .every((t) => hay.includes(t));
}

/** Search and category filters for the journal. Searches full article text. */
export function JournalIndex({ articles }: { articles: ArticleSummary[] }) {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('all');

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const c = params.get('category');
    const q = params.get('q');
    // Restores filters from a shared link after mount.
    /* eslint-disable react-hooks/set-state-in-effect */
    if (c && CATEGORY_LABELS[c]) setCategory(c);
    if (q) setQuery(q);
    /* eslint-enable react-hooks/set-state-in-effect */
  }, []);

  const categories = useMemo(() => [...new Set(articles.map((a) => a.category))], [articles]);
  const shown = articles.filter((a) => (category === 'all' || a.category === category) && matches(a, query.trim()));

  return (
    <div>
      <div className="grid-12 gap-y-6">
        <div className="col-span-12 lg:col-span-5">
          <label htmlFor="journal-search" className="label mb-2 block">
            Search the journal
          </label>
          <input
            id="journal-search"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Try “retrieval” or “forecasting”"
            className="field"
          />
        </div>
        <div className="col-span-12 flex flex-wrap content-end gap-2 lg:col-span-7 lg:justify-end" role="group" aria-label="Filter by topic">
          <button type="button" className="tag cursor-pointer" aria-pressed={category === 'all'} onClick={() => setCategory('all')}>
            All topics
          </button>
          {categories.map((c) => (
            <button key={c} type="button" className="tag cursor-pointer" aria-pressed={category === c} onClick={() => setCategory(c)}>
              {CATEGORY_LABELS[c] ?? c}
            </button>
          ))}
        </div>
      </div>

      <p className="meta mt-8" aria-live="polite">
        {shown.length} {shown.length === 1 ? 'article' : 'articles'}
        {query ? ` matching “${query}”` : ''}
      </p>

      {shown.length ? (
        <ol className="mt-4 border-t border-line">
          {shown.map((a) => (
            <li key={a.slug} className="border-b border-line">
              <Link href={`/journal/${a.slug}`} className="group grid-12 gap-y-3 py-9">
                <div className="col-span-12 flex flex-wrap items-center gap-x-4 gap-y-1 text-[0.8125rem] text-muted md:col-span-3 md:flex-col md:items-start">
                  <time dateTime={a.publishedOn} className="mono">
                    {formatPartialDate(a.publishedOn, 'long')}
                  </time>
                  <span>{CATEGORY_LABELS[a.category]}</span>
                  <span>{a.minutes} min read</span>
                </div>
                <div className="col-span-12 md:col-span-9">
                  <h2 className="h2 transition-colors group-hover:text-gold">
                    {a.title} <SampleBadge show={a.sample} />
                  </h2>
                  <p className="mt-4 max-w-[60ch] text-[1.0625rem] text-muted">{a.excerpt}</p>
                  {a.tags.length ? (
                    <ul className="mt-4 flex flex-wrap gap-2">
                      {a.tags.map((t) => (
                        <li key={t} className="tag">
                          {t}
                        </li>
                      ))}
                    </ul>
                  ) : null}
                </div>
              </Link>
            </li>
          ))}
        </ol>
      ) : (
        <div className="mt-8 border border-dashed p-8" style={{ borderColor: 'var(--line-strong)' }}>
          <p className="h4">No articles match that search</p>
          <p className="meta mt-2">Try a broader word, or clear the topic filter.</p>
          <button
            type="button"
            className="btn mt-5"
            onClick={() => {
              setQuery('');
              setCategory('all');
            }}
          >
            Clear search and filters
          </button>
        </div>
      )}
    </div>
  );
}
