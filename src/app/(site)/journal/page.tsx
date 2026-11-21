import type { Metadata } from 'next';
import { JournalIndex } from '@/components/journal/JournalIndex';
import { EmptyState } from '@/components/ui/EmptyState';
import { JsonLd } from '@/components/ui/JsonLd';
import { PageHeader } from '@/components/ui/PageHeader';
import { getArticles } from '@/lib/content';
import { requireSection } from '@/lib/sections';
import { breadcrumbJsonLd, pageMetadata } from '@/lib/seo';

export const metadata: Metadata = pageMetadata({
  title: 'Journal: The Curious Mind',
  description: 'Writing by Hrishikesh Kochale on artificial intelligence, technology, markets, startups, research, travel and the lessons in between.',
  path: '/journal',
});

export default async function JournalPage() {
  await requireSection('journal');
  const articles = await getArticles();
  return (
    <>
      <JsonLd data={breadcrumbJsonLd([{ name: 'Home', path: '/' }, { name: 'Journal', path: '/journal' }])} />
      <PageHeader
        title={
          <>
            The Curious <span className="person">Mind.</span>
          </>
        }
        lede="Thinking out loud about AI, technology, markets and ideas, with the occasional trip, recipe or lesson along the way."
        aside={
          <dl className="space-y-4 text-[0.9375rem]">
            <div>
              <dt className="meta">Articles</dt>
              <dd className="mono mt-1 text-[1.5rem]">{articles.length}</dd>
            </div>
            <div>
              <dt className="meta">Reading time in total</dt>
              <dd className="mono mt-1 text-[1.5rem]">{articles.reduce((n, a) => n + a.minutes, 0)} min</dd>
            </div>
          </dl>
        }
      />
      <section aria-label="Articles" className="section pt-14">
        <div className="wrap">
          {articles.length ? (
            <JournalIndex
              articles={articles.map((a) => ({
                slug: a.slug,
                title: a.title,
                excerpt: a.excerpt,
                category: a.category,
                tags: [...a.tags],
                publishedOn: a.publishedOn,
                minutes: a.minutes,
                text: a.text.slice(0, 6000),
                sample: a.sample,
                featured: a.featured,
              }))}
            />
          ) : (
            <EmptyState title="The first article is on its way">New writing is published from the admin under Journal articles.</EmptyState>
          )}
        </div>
      </section>
    </>
  );
}
