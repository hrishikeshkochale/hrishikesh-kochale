# Hrishikesh Kochale

The personal website of Hrishikesh Kochale: one person seen through two exposures, the Professional and the Person.

Built with Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS 4, Motion, Keystatic and d3.

## Quick start

```bash
npm install
cp .env.example .env.local     # optional for local work; every integration has a fallback
npm run dev
```

- Site: http://localhost:3000
- Content admin: http://localhost:3000/keystatic

Node 20.9 or newer is required.

## What is where

| Brief section | Route | Main files |
| --- | --- | --- |
| Homepage: intro, hero, identity words, two worlds, constellation, selected work, Now, "I'm here to" | `/` | `src/app/(site)/page.tsx`, `src/components/home/*` |
| About: story, chapters, interactive timeline, values, scrapbook | `/about` | `src/app/(site)/about/page.tsx`, `src/components/data/LifeTimeline.tsx` |
| Professional world: career timeline, academic journey, capability map, achievements | `/work` | `src/app/(site)/work/page.tsx`, `src/components/work/*` |
| Résumé: interactive, print-friendly, PDF download | `/work/resume` | `src/app/(site)/work/resume/page.tsx` |
| Innovation Lab: filters, Currently Building, case studies, live demo embeds | `/lab`, `/lab/[slug]` | `src/components/lab/*` |
| Life hub | `/life` | `src/app/(site)/life/page.tsx` |
| Sound Room: vinyl player, waveform, playlists | `/life/music` | `src/components/life/VinylPlayer.tsx` |
| Travel: world map, derived statistics, stories | `/life/travel`, `/life/travel/[slug]` | `src/components/life/WorldMap.tsx`, `src/lib/world.ts` |
| Hiking: GPX parsing, elevation profiles, route outlines, unit toggle | `/life/hiking`, `/life/hiking/[slug]` | `src/lib/gpx.ts`, `src/components/life/ElevationProfile.tsx` |
| Cooking: serving scaler, checklists | `/life/cooking`, `/life/cooking/[slug]` | `src/components/life/RecipeView.tsx` |
| Sports: prediction ledger, accuracy, Brier score, calibration | `/life/sports` | `src/components/life/PredictionLedger.tsx` |
| Journal: search, categories, reading progress, related, share, code and charts | `/journal`, `/journal/[slug]` | `src/components/journal/*` |
| Now page with last-updated date | `/now` | `src/app/(site)/now/page.tsx` |
| A Life in Data | `/life-in-data` | `src/app/(site)/life-in-data/page.tsx`, `src/lib/stats.ts` |
| Ask Me Anything (AI digital twin) | panel on every page, `/api/ask` | `src/components/ai/AskPanel.tsx`, `src/lib/ai/*` |
| Contact with pathways, validation, spam protection | `/contact`, `/api/contact` | `src/components/contact/ContactForm.tsx` |
| Command palette (`Ctrl K`, `⌘K` or `/`) | everywhere | `src/components/layout/CommandPalette.tsx` |
| SEO: metadata, Open Graph images, JSON-LD, sitemap, robots | | `src/lib/seo.ts`, `src/app/sitemap.ts`, `src/app/**/opengraph-image.tsx` |

Planning documents (creative direction, sitemap, user journeys, design system, architecture, content models, roadmap) are in [`docs/`](docs).

## Content

All content lives in `content/` as YAML and Markdoc files and is edited through Keystatic at `/keystatic`. No database is needed. See [docs/06-content-guide.md](docs/06-content-guide.md).

**Real and sample content.** Facts about Hrishikesh (education, roles, skills, project names, places lived, current focus) are real. Trips, trails, recipes, music, sports predictions and journal articles are **samples**, marked with a visible "Sample" badge. One switch, *Site settings, Show sample content*, hides every sample at once. Statistics that include samples say so. The AI assistant never uses sample content.

**Fill these in first:** portrait, résumé PDF, public email, LinkedIn and GitHub URLs (all in Site settings), then the case studies in Projects.

## Environment variables

Copy `.env.example`. Nothing is required to run locally.

| Variable | Purpose | Without it |
| --- | --- | --- |
| `NEXT_PUBLIC_SITE_URL` | Canonical URL for SEO and social previews | Uses the Vercel production URL, or localhost |
| `ANTHROPIC_API_KEY`, `ANTHROPIC_MODEL` | Ask Me Anything answers | Assistant answers with matching passages from the site |
| `RESEND_API_KEY`, `CONTACT_TO_EMAIL`, `CONTACT_FROM_EMAIL` | Contact form delivery | Development: logged to the console. Production: the form says it is not connected and points to other channels |
| `NEXT_PUBLIC_TURNSTILE_SITE_KEY`, `TURNSTILE_SECRET_KEY` | Cloudflare Turnstile on the contact form | Honeypot, timing check and rate limit still apply |
| `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN` | Rate limits shared across serverless instances | In-memory rate limit per instance |
| `NEXT_PUBLIC_PLAUSIBLE_DOMAIN` | Cookie-free analytics | No analytics |
| `NEXT_PUBLIC_KEYSTATIC_STORAGE`, `NEXT_PUBLIC_KEYSTATIC_GITHUB_REPO`, `KEYSTATIC_*` | Editing content in production through GitHub | Admin edits local files in development and is switched off in production |

Secrets are only read in route handlers on the server. Nothing secret uses the `NEXT_PUBLIC_` prefix.

## Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Development server with the content admin |
| `npm run build` / `npm start` | Production build and server |
| `npm run typecheck` | TypeScript |
| `npm run lint` | ESLint (Next.js core web vitals rules) |
| `npm test` | Unit tests (Vitest) |
| `npm run test:e2e` | End-to-end tests (Playwright) against a production build |
| `npm run check` | Typecheck, lint and unit tests |

## Deployment

Vercel is the intended host. See [docs/07-deployment.md](docs/07-deployment.md) for the full checklist, including switching the admin to GitHub mode.

## Quality

Testing and QA notes, including accessibility and performance checks, are in [docs/08-qa.md](docs/08-qa.md).

## Credits

Typefaces: Newsreader (Production Type), Archivo (Omnibus-Type) and IBM Plex Mono (IBM), all under the SIL Open Font License, self-hosted from `src/fonts`. World map data: Natural Earth via `world-atlas`.
