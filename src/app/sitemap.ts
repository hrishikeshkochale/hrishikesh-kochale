import type { MetadataRoute } from 'next';
import { getArticles, getDestinations, getNow, getProjects, getRecipes, getSettings, getTrails } from '@/lib/content';
import { siteUrl } from '@/lib/seo';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [settings, projects, articles, destinations, trails, recipes, now] = await Promise.all([
    getSettings(),
    getProjects(),
    getArticles(),
    getDestinations(),
    getTrails(),
    getRecipes(),
    getNow(),
  ]);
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
    page('/work', 0.9),
    page('/work/resume', 0.8),
    page('/lab', 0.8),
    ...projects.map((p) => page(`/lab/${p.slug}`, 0.7)),
    page('/life', 0.6),
    ...(s.music ? [page('/life/music', 0.5)] : []),
    ...(s.travel ? [page('/life/travel', 0.5), ...destinations.filter((d) => d.storyText.trim()).map((d) => page(`/life/travel/${d.slug}`, 0.4))] : []),
    ...(s.hiking ? [page('/life/hiking', 0.5), ...trails.map((t) => page(`/life/hiking/${t.slug}`, 0.4))] : []),
    ...(s.cooking ? [page('/life/cooking', 0.5), ...recipes.map((r) => page(`/life/cooking/${r.slug}`, 0.4))] : []),
    ...(s.sports ? [page('/life/sports', 0.5)] : []),
    ...(s.journal ? [page('/journal', 0.7), ...articles.map((a) => page(`/journal/${a.slug}`, 0.6, a.updatedOn || a.publishedOn))] : []),
    page('/now', 0.6, now?.updatedOn),
    ...(s.lifeInData ? [page('/life-in-data', 0.5)] : []),
    page('/contact', 0.7),
  ];
}
