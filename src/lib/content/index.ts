import 'server-only';
import { cache } from 'react';
import { createReader } from '@keystatic/core/reader';
import type { Entry } from '@keystatic/core/reader';
import Markdoc, { type Node } from '@markdoc/markdoc';
import keystaticConfig from '@/keystatic';
import { sortKey } from '@/lib/dates';
import { readingTime } from '@/lib/text';

const reader = createReader(process.cwd(), keystaticConfig);

type C = typeof keystaticConfig.collections;
type S = typeof keystaticConfig.singletons;

export type Settings = Entry<S['settings']>;
export type Profile = Entry<S['profile']>;
export type Now = Entry<S['now']>;
export type Assistant = Entry<S['assistant']>;
export type Hobbies = Entry<S['hobbies']>;

type WithSlug<T> = T & { slug: string };
export type Experience = WithSlug<Entry<C['experience']>>;
export type Education = WithSlug<Entry<C['education']>>;
export type SkillDomain = WithSlug<Entry<C['skills']>>;
export type Achievement = WithSlug<Entry<C['achievements']>>;
export type Project = WithSlug<Entry<C['projects']>>;
export type Article = WithSlug<Omit<Entry<C['articles']>, 'body'>> & {
  body: Node;
  text: string;
  minutes: number;
};
const isProduction = process.env.NODE_ENV === 'production';

type Visibility = { status?: string; sample?: boolean };

/** Drafts are hidden in production. Samples are hidden when the site setting is off. */
function isVisible(item: Visibility, showSamples: boolean): boolean {
  if (item.status === 'draft' && isProduction) return false;
  if (item.sample && !showSamples) return false;
  return true;
}

export function visibleItems<T extends Visibility>(items: readonly T[] | undefined, showSamples: boolean): T[] {
  return (items ?? []).filter((i) => isVisible(i, showSamples));
}

const DEFAULT_SETTINGS = {
  name: 'Hrishikesh Kochale',
  headlineProfessional: 'Building with intelligence.',
  headlinePersonal: 'Living with curiosity.',
  showSampleContent: false,
};

export const getSettings = cache(async (): Promise<Settings> => {
  const settings = await reader.singletons.settings.read();
  if (!settings) throw new Error('Missing content/settings.yaml. Open /keystatic to create Site settings.');
  return { ...DEFAULT_SETTINGS, ...settings };
});

const showSamples = async () => (await getSettings()).showSampleContent;

export const getProfile = cache(async () => {
  const profile = await reader.singletons.profile.read();
  const show = await showSamples();
  if (!profile) return null;
  return {
    ...profile,
    chapters: visibleItems(profile.chapters, show),
    values: visibleItems(profile.values, show),
    quotes: visibleItems(profile.quotes, show),
    scrapbook: visibleItems(profile.scrapbook, show),
  };
});

export const getNow = cache(async () => reader.singletons.now.read());

export const getAssistant = cache(async () => reader.singletons.assistant.read());

export const getHobbies = cache(async () => reader.singletons.hobbies.read());

async function all<K extends keyof C>(name: K) {
  const entries = await reader.collections[name].all();
  const show = await showSamples();
  return visibleItems(
    entries.map(({ slug, entry }) => ({ ...(entry as object), slug }) as WithSlug<Entry<C[K]>>),
    show,
  );
}

export const getExperience = cache(async () =>
  (await all('experience')).sort((a, b) => sortKey(b.start) - sortKey(a.start)),
);

export const getEducation = cache(async () =>
  (await all('education')).sort((a, b) => sortKey(b.start) - sortKey(a.start)),
);

export const getSkills = cache(async () => (await all('skills')).sort((a, b) => (a.order ?? 0) - (b.order ?? 0)));

export const getAchievements = cache(async () =>
  (await all('achievements')).sort((a, b) => sortKey(b.date) - sortKey(a.date)),
);

export const getProjects = cache(async () =>
  (await all('projects')).sort((a, b) => (a.order ?? 99) - (b.order ?? 99) || a.title.localeCompare(b.title)),
);

export const getProject = cache(async (slug: string) => (await getProjects()).find((p) => p.slug === slug) ?? null);

/** Collects the plain text of a Markdoc document (for search, reading time and the assistant). */
export function markdocText(node: Node): string {
  const parts: string[] = [];
  const visit = (n: Node) => {
    if (n.type === 'text' && typeof n.attributes.content === 'string') parts.push(n.attributes.content);
    if (n.type === 'code' && typeof n.attributes.content === 'string') parts.push(n.attributes.content);
    if (n.type === 'fence' && typeof n.attributes.content === 'string') parts.push(n.attributes.content);
    if (n.type === 'tag' && n.tag === 'chart') {
      parts.push(String(n.attributes.title ?? ''));
    }
    for (const child of n.children) visit(child);
    if (['paragraph', 'heading', 'item', 'blockquote', 'fence'].includes(n.type)) parts.push('\n');
  };
  visit(node);
  return parts.join(' ').replace(/[ \t]+/g, ' ').replace(/\s*\n\s*/g, '\n').trim();
}

export const getArticles = cache(async (): Promise<Article[]> => {
  const entries = await reader.collections.articles.all({ resolveLinkedFiles: true });
  const show = await showSamples();
  const mapped = entries.map(({ slug, entry }) => {
    const text = markdocText(entry.body.node);
    return { ...entry, slug, body: entry.body.node, text, minutes: readingTime(text) };
  });
  return visibleItems(mapped, show).sort((a, b) => sortKey(b.publishedOn) - sortKey(a.publishedOn));
});

export const getArticle = cache(async (slug: string) => (await getArticles()).find((a) => a.slug === slug) ?? null);

export { Markdoc };
