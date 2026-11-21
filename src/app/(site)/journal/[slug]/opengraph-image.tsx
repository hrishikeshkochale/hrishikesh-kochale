import { getArticle, getArticles } from '@/lib/content';
import { renderOg, OG_SIZE } from '@/lib/og';

export const alt = 'Journal article by Hrishikesh Kochale';
export const size = OG_SIZE;
export const contentType = 'image/png';

export async function generateStaticParams() {
  return (await getArticles()).map((a) => ({ slug: a.slug }));
}

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const article = await getArticle(slug);
  return renderOg({ title: article?.title ?? 'The Curious Mind', kicker: 'the curious mind' });
}
