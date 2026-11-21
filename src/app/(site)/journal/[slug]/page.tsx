import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { headingsOf, MarkdocContent } from '@/components/journal/MarkdocContent';
import { ReadingProgress } from '@/components/journal/ReadingProgress';
import { ShareLinks } from '@/components/journal/ShareLinks';
import { JsonLd } from '@/components/ui/JsonLd';
import { SampleBadge } from '@/components/ui/SampleBadge';
import { getArticle, getArticles, getSettings } from '@/lib/content';
import { formatPartialDate } from '@/lib/dates';
import { ARTICLE_CATEGORIES as CATEGORY_LABELS } from '@/lib/journal';
import { requireSection } from '@/lib/sections';
import { articleJsonLd, breadcrumbJsonLd, pageMetadata, siteUrl } from '@/lib/seo';

type Params = { params: Promise<{ slug: string }> };

export async function generateStaticParams() {
  return (await getArticles()).map((a) => ({ slug: a.slug }));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params;
  const a = await getArticle(slug);
  if (!a) return {};
  return pageMetadata({
    title: a.title,
    description: a.excerpt,
    path: `/journal/${slug}`,
    type: 'article',
    publishedTime: a.publishedOn,
    modifiedTime: a.updatedOn ?? undefined,
    tags: [...a.tags],
  });
}

export default async function ArticlePage({ params }: Params) {
  await requireSection('journal');
  const { slug } = await params;
  const [article, all, settings] = await Promise.all([getArticle(slug), getArticles(), getSettings()]);
  if (!article) notFound();

  const toc = headingsOf(article.body);
  const related = all
    .filter((a) => a.slug !== slug)
    .map((a) => ({ a, score: a.tags.filter((t) => article.tags.includes(t)).length * 2 + (a.category === article.category ? 1 : 0) }))
    .sort((x, y) => y.score - x.score)
    .slice(0, 3)
    .map((x) => x.a);
  const url = siteUrl(`/journal/${slug}`);

  return (
    <article>
      <ReadingProgress />
      <JsonLd
        data={[
          articleJsonLd({
            title: article.title,
            description: article.excerpt,
            path: `/journal/${slug}`,
            published: article.publishedOn,
            modified: article.updatedOn,
            author: settings.name,
            tags: [...article.tags],
          }),
          breadcrumbJsonLd([
            { name: 'Home', path: '/' },
            { name: 'Journal', path: '/journal' },
            { name: article.title, path: `/journal/${slug}` },
          ]),
        ]}
      />
      <header className="border-b border-line pb-14 pt-[calc(var(--header-h)+clamp(2.5rem,6vw,5rem))]">
        <div className="wrap grid-12">
          <div className="col-span-12 lg:col-span-9 lg:col-start-2">
            <Link href="/journal" className="link meta text-[0.9375rem]">
              The Curious Mind
            </Link>
            <p className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-1 text-[0.8125rem] text-muted">
              <Link href={`/journal?category=${article.category}`} className="link-quiet">
                {CATEGORY_LABELS[article.category]}
              </Link>
              <time dateTime={article.publishedOn} className="mono">
                {formatPartialDate(article.publishedOn, 'long')}
              </time>
              {article.updatedOn ? <span>Updated {formatPartialDate(article.updatedOn, 'long')}</span> : null}
              <span>{article.minutes} min read</span>
              <SampleBadge show={article.sample} />
            </p>
            <h1 className="h1 mt-6 max-w-[20ch]">{article.title}</h1>
            {article.excerpt ? <p className="lede mt-6 max-w-[44ch] text-muted">{article.excerpt}</p> : null}
          </div>
        </div>
      </header>

      <div className="wrap grid-12 gap-y-12 py-[clamp(3rem,6vw,5rem)]">
        <aside className="col-span-12 lg:order-2 lg:col-span-3 lg:col-start-10">
          <div className="space-y-8 lg:sticky lg:top-[calc(var(--header-h)+2rem)]">
            {toc.length > 1 ? (
              <nav aria-label="In this article">
                <p className="label mb-3">In this article</p>
                <ol className="space-y-2 text-[0.9375rem]">
                  {toc.map((h) => (
                    <li key={h.id}>
                      <a href={`#${h.id}`} className="link-quiet text-muted hover:text-fg">
                        {h.text}
                      </a>
                    </li>
                  ))}
                </ol>
              </nav>
            ) : null}
            <div>
              <p className="label mb-3">Share</p>
              <ShareLinks url={url} title={article.title} />
            </div>
            {article.tags.length ? (
              <div>
                <p className="label mb-3">Tags</p>
                <ul className="flex flex-wrap gap-2">
                  {article.tags.map((t) => (
                    <li key={t}>
                      <Link href={`/journal?q=${encodeURIComponent(t)}`} className="tag hover:text-fg">
                        {t}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
          </div>
        </aside>
        <div className="col-span-12 lg:order-1 lg:col-span-7 lg:col-start-2">
          <MarkdocContent node={article.body} />
        </div>
      </div>

      {related.length ? (
        <nav aria-labelledby="related" className="border-t border-line">
          <div className="wrap py-16">
            <h2 id="related" className="label mb-8">
              Related reading
            </h2>
            <ul className="grid gap-x-[var(--gutter)] gap-y-10 md:grid-cols-3">
              {related.map((r) => (
                <li key={r.slug}>
                  <Link href={`/journal/${r.slug}`} className="group block border-t border-line pt-5">
                    <span className="meta">
                      {CATEGORY_LABELS[r.category]}, {r.minutes} min
                    </span>
                    <span className="h3 mt-2 block transition-colors group-hover:text-gold">{r.title}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </nav>
      ) : null}
    </article>
  );
}
