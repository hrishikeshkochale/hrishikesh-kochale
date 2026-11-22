import type { MetadataRoute } from 'next';
import { getArticles, getNow, getProjects, getSettings } from '@/lib/content';
import { siteUrl } from '@/lib/seo';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [settings, projects, articles, now] = await Promise.all([getSettings(), getProjects(), getArticles(), getNow()]);
  const s = settings.sections;
  const page = (path: string, priority: number, lastModified?: string | null): MetadataRoute.Sitemap[number] => ({
    url: siteUrl(path),
    priority,
    changeFrequency: 'monthly',
    ...(lastModified ? { lastModified } : {}),
  });

  return [
    page('/', 1),
    page('/about', 0.9),
    page('/journey', 0.9),
    page('/work', 0.9),
    page('/work/resume', 0.8),
    page('/projects', 0.8),
    ...projects.map((p) => page(`/projects/${p.slug}`, 0.7)),
    page('/hobbies', 0.6),
    ...(s.journal ? [page('/journal', 0.7), ...articles.map((a) => page(`/journal/${a.slug}`, 0.6, a.updatedOn || a.publishedOn))] : []),
    page('/now', 0.6, now?.updatedOn),
    page('/contact', 0.7),
  ];
}
