# Hrishikesh Kochale

The personal website of Hrishikesh Kochale: one person seen through two exposures, the Professional and the Person.

Built with Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS 4, Motion and Keystatic.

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
| Homepage: intro, hero with portrait and journey strip, selected projects, AI path, identity words, two worlds, Now | `/` | `src/app/(site)/page.tsx`, `src/components/home/*` |
| About: story chapters, how I work | `/about` | `src/app/(site)/about/page.tsx` |
| Journey: education and career timeline with GPAs and results | `/journey` | `src/components/journey/*`, `src/lib/journey.ts` |
| Expertise: results, AI path, capability map, leadership, degrees | `/work` | `src/app/(site)/work/page.tsx`, `src/components/work/*`, `src/lib/ai-path.ts` |
| Résumé: interactive, print-friendly, save as PDF | `/work/resume` | `src/app/(site)/work/resume/page.tsx` |
| Projects: products, models, case studies with pipelines and figures | `/projects`, `/projects/[slug]` | `src/components/projects/*` |
| Hobbies: one page, plus the interest constellation | `/hobbies` | `src/app/(site)/hobbies/page.tsx`, `content/hobbies.yaml` |
| Journal (hidden until the first article) | `/journal`, `/journal/[slug]` | `src/components/journal/*` |
| Now page with last-updated date | `/now` | `src/app/(site)/now/page.tsx` |
| Ask Me Anything (AI digital twin) | panel on every page, `/api/ask` | `src/components/ai/AskPanel.tsx`, `src/lib/ai/*` |
| Contact with pathways, validation, spam protection | `/contact`, `/api/contact` | `src/components/contact/ContactForm.tsx` |
| Command palette (`Ctrl K`, `⌘K` or `/`) | everywhere | `src/components/layout/CommandPalette.tsx` |
| SEO: metadata, Open Graph images, JSON-LD, sitemap, robots | | `src/lib/seo.ts`, `src/app/sitemap.ts`, `src/app/**/opengraph-image.tsx` |

Planning documents (creative direction, sitemap, user journeys, design system, architecture, content models, roadmap) are in [`docs/`](docs).

## Content

All content lives in `content/` as YAML and Markdoc files and is edited through Keystatic at `/keystatic`. No database is needed. See [docs/06-content-guide.md](docs/06-content-guide.md).

**All content is real.** Roles, results, degrees and GPAs come from Hrishikesh's résumés; Snout&About comes from its proof-of-concept document. There is no sample content, and location is intentionally not shown anywhere. The sample mechanism still exists (*Site settings, Show sample content*) for drafting new sections.

**Still to fill in:** the ProcureIQ case study, project screenshots, and the first journal article (then turn Journal on in Site settings).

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

Typefaces: Archivo (Omnibus-Type), Newsreader (Production Type) and IBM Plex Mono (IBM), all under the SIL Open Font License, self-hosted from `src/fonts`. World map data: Natural Earth via `world-atlas`.
