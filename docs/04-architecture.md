# 04. Architecture

## Technical stack

| Concern | Choice | Why |
| --- | --- | --- |
| Framework | Next.js 16 (App Router), React 19, TypeScript | Server components, static generation, route handlers |
| Styling | Tailwind CSS v4 plus CSS custom properties | Tokens live in CSS so both themes switch without re-rendering |
| Motion | Motion for React | Declarative, respects reduced motion |
| CMS | Keystatic | Git-based, no database, admin UI at `/keystatic`, draft states, image and audio uploads, free |
| Maps | d3-geo with Natural Earth (world-atlas) | No API key, no tile requests, renders on the server, small payload. Chosen over Mapbox for performance and zero cost |
| Charts | d3-shape and d3-scale, rendered as SVG | Full typographic control; lighter than a chart library |
| 3D | Hand-projected 3D constellation in SVG | Purposeful depth without shipping Three.js (about 600 KB) |
| AI assistant | Anthropic Messages API with lexical (BM25) retrieval | Corpus is small; BM25 is exact, explainable and needs no vector store |
| Rate limiting | Upstash Redis REST when configured, in-memory fallback | Works on serverless and locally |
| Contact delivery | Resend REST API, optional Cloudflare Turnstile | Spam protection without cookies |
| Analytics | Plausible (optional, cookie-free) | Privacy-conscious |
| Database | Not required | Content is versioned in Git. Supabase can be added later for comments or guestbooks |

## Directory structure

```
content/                 All editable content (YAML and Markdoc), managed by Keystatic
public/                  Uploaded images, audio, résumé PDF
src/app/                 Routes (App Router)
src/components/          UI, grouped by world: layout, home, work, lab, life, journal, data, ai, contact
src/lib/content/         Typed content loaders built on the Keystatic reader
src/lib/ai/              Retrieval index, prompt building, rate limiting
src/lib/                 Pure utilities (geo, gpx, recipes, stats, seo)
keystatic.config.ts      CMS schema (single source of truth for content models)
tests/                   Vitest unit tests and Playwright end-to-end tests
```

## Component architecture

- Server components by default. Pages read content on the server and pass plain data to small client islands.
- Client islands: `CommandPalette`, `ThemeToggle`, `Intro`, `IdentityWords`, `TwoWorlds`, `Constellation`, `ProjectFilter`, `VinylPlayer`, `WorldMap`, `TrailExplorer`, `RecipeScaler`, `PredictionLedger`, `JournalSearch`, `ReadingProgress`, `AskPanel`, `ContactForm`.
- Shared primitives: `PageHeader`, `Section`, `Marginalia`, `Tag`, `SampleBadge`, `TextLink`, `Figure`, `EmptyState`.

## Data and content models

Defined in `keystatic.config.ts`. Every collection entry carries `status` (`published` or `draft`) and `sample` (boolean).

| Model | Key fields |
| --- | --- |
| Site settings | name, headline, statement, portrait, email, LinkedIn, GitHub, socials, scheduling link, résumé PDF, section visibility, show sample content |
| Profile | introduction, story chapters, values, philosophy, ambitions |
| Experience | organization, role, start, end, location, summary, highlights, skills, focus areas |
| Education | institution, degree, field, start, end, GPA (optional), specialization, coursework |
| Skills | domain, description, skills (name, context) |
| Achievements | title, date, type (certification, award, milestone), issuer, link, evidence |
| Timeline | date, title, world (professional, personal), description |
| Projects | title, summary, categories, status, year, stack, links, and every case study section from the brief |
| Destinations | place, country, coordinates, visited dates, kind (home or journey), story, photos, favorite |
| Trails | name, region, park, date, distance, gain, difficulty, GPX file or profile points, journal |
| Recipes | title, kind (dish or cocktail), cuisine, servings, times, ingredients (amount, unit, item), steps, story, photo |
| Music | influences, playlists (Spotify or Apple embed URL), recordings (audio file, story) |
| Sports | favorites, moments, predictions (question, confidence, outcome) |
| Articles | title, excerpt, category, tags, date, body (Markdoc with code, callout and chart blocks) |
| Books | title, author, status, finished date |
| Goals | title, kind, achieved, date |
| Now | updated on, building, learning, reading, listening, exploring, interests, goals, experiments, reflection |
| Assistant | enabled, additional approved facts, contact guidance |

## Derived statistics

All numbers on Travel, Hiking, Sports and Life in Data are computed in `src/lib/stats.ts` from published entries. When sample entries contribute to a number, the display is marked "Includes sample entries". Turning off sample content removes them everywhere at once.

## AI assistant (Ask Me Anything)

1. Build-time and request-time index: published, non-sample-gated content is flattened into passages with a URL each (`src/lib/ai/corpus.ts`).
2. Retrieval: BM25 over passages, top 8 (`src/lib/ai/retrieve.ts`).
3. Generation: the model receives only those passages, a strict system prompt (AI, third person, no invention, say "not published" when unknown, cite pages) and the visitor question, delimited as untrusted input.
4. Safety: 1,500 character question limit (6,000 for job descriptions), control characters stripped, per-IP rate limit (12 per 10 minutes), no tool use, responses rendered as plain text with internal links only.
5. Fallback: without `ANTHROPIC_API_KEY`, or if the API fails, the endpoint returns the best matching passages so the feature still works.

## Security

- Secrets only in server environment variables; nothing prefixed `NEXT_PUBLIC_` is secret.
- Route handlers validate with Zod, cap body size, and rate limit.
- Contact form: honeypot field, minimum fill time, optional Turnstile verification, rate limit.
- Security headers set in `next.config.ts`.
- The Keystatic admin writes to the local file system in development and to GitHub (with GitHub OAuth) in production, so only repository collaborators can edit.
