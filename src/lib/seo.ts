import type { Metadata } from 'next';

export const SITE_NAME = 'Hrishikesh Kochale';

/** Canonical origin: the configured domain, else Vercel's production URL, else localhost. */
export function siteUrl(path = ''): string {
  const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL;
  const base = (process.env.NEXT_PUBLIC_SITE_URL || (vercel ? `https://${vercel}` : 'http://localhost:3000')).replace(/\/$/, '');
  return `${base}${path.startsWith('/') || !path ? path : `/${path}`}`;
}

type PageMeta = {
  title: string;
  description: string;
  path: string;
  type?: 'website' | 'article' | 'profile';
  publishedTime?: string;
  modifiedTime?: string;
  tags?: string[];
  image?: string;
};

export function pageMetadata({ title, description, path, type = 'website', publishedTime, modifiedTime, tags, image }: PageMeta): Metadata {
  const url = siteUrl(path);
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: {
      title,
      description,
      url,
      siteName: SITE_NAME,
      type,
      locale: 'en_US',
      ...(type === 'article' ? { publishedTime, modifiedTime, tags, authors: [SITE_NAME] } : {}),
      ...(image ? { images: [{ url: image }] } : {}),
    },
    twitter: { card: 'summary_large_image', title, description },
  };
}

type JsonLd = Record<string, unknown>;

export function personJsonLd(input: {
  name: string;
  description?: string | null;
  jobTitle?: string;
  worksFor?: string;
  alumniOf: string[];
  sameAs: string[];
  image?: string | null;
  knowsAbout: string[];
}): JsonLd {
  return {
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: input.name,
    url: siteUrl('/'),
    description: input.description ?? undefined,
    jobTitle: input.jobTitle,
    worksFor: input.worksFor ? { '@type': 'Organization', name: input.worksFor } : undefined,
    alumniOf: input.alumniOf.map((name) => ({ '@type': 'CollegeOrUniversity', name })),
    sameAs: input.sameAs.length ? input.sameAs : undefined,
    image: input.image ? siteUrl(input.image) : undefined,
    knowsAbout: input.knowsAbout,
  };
}

export function creativeWorkJsonLd(input: { name: string; description: string; path: string; keywords: string[]; dateCreated?: string; author: string }): JsonLd {
  return {
    '@context': 'https://schema.org',
    '@type': 'CreativeWork',
    name: input.name,
    description: input.description,
    url: siteUrl(input.path),
    keywords: input.keywords.join(', '),
    dateCreated: input.dateCreated || undefined,
    creator: { '@type': 'Person', name: input.author, url: siteUrl('/') },
  };
}

export function articleJsonLd(input: { title: string; description: string; path: string; published: string; modified?: string | null; author: string; tags: string[] }): JsonLd {
  return {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: input.title,
    description: input.description,
    url: siteUrl(input.path),
    mainEntityOfPage: siteUrl(input.path),
    datePublished: input.published,
    dateModified: input.modified || input.published,
    author: { '@type': 'Person', name: input.author, url: siteUrl('/') },
    keywords: input.tags.join(', '),
  };
}

export function recipeJsonLd(input: {
  name: string;
  description: string;
  path: string;
  author: string;
  servings: number;
  prepMinutes?: number | null;
  cookMinutes?: number | null;
  ingredients: string[];
  steps: string[];
  cuisine?: string;
}): JsonLd {
  const iso = (m?: number | null) => (m ? `PT${m}M` : undefined);
  return {
    '@context': 'https://schema.org',
    '@type': 'Recipe',
    name: input.name,
    description: input.description,
    url: siteUrl(input.path),
    author: { '@type': 'Person', name: input.author },
    recipeYield: `${input.servings} servings`,
    prepTime: iso(input.prepMinutes),
    cookTime: iso(input.cookMinutes),
    recipeCuisine: input.cuisine,
    recipeIngredient: input.ingredients,
    recipeInstructions: input.steps.map((text) => ({ '@type': 'HowToStep', text })),
  };
}

export function breadcrumbJsonLd(items: { name: string; path: string }[]): JsonLd {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, i) => ({ '@type': 'ListItem', position: i + 1, name: item.name, item: siteUrl(item.path) })),
  };
}

/** Serializes JSON-LD safely for a <script> tag. */
export function jsonLdString(data: JsonLd | JsonLd[]): string {
  return JSON.stringify(data).replace(/</g, '\\u003c');
}
