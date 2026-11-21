# 07. Deployment

## 1. Repository

```bash
git init
git add .
git commit -m "Initial site"
git branch -M main
git remote add origin git@github.com:<your-username>/hrishikesh-kochale.git
git push -u origin main
```

## 2. Vercel

1. Import the repository at vercel.com/new. The framework is detected as Next.js; no build settings need changing.
2. Add environment variables from `.env.example` under Project Settings, Environment Variables. None are required for the first deploy: the canonical URL defaults to the project's vercel.app address until `NEXT_PUBLIC_SITE_URL` is set to a custom domain.
3. Deploy, then add the custom domain under Project Settings, Domains.

## 3. Content admin in production (Keystatic GitHub mode)

Locally the admin writes files on disk. A deployed site keeps the admin switched off until GitHub mode is set up; then every save becomes a commit and Vercel redeploys automatically. Only people with access to the repository can edit.

1. On your computer, add these two lines to `.env.local`:
   ```
   NEXT_PUBLIC_KEYSTATIC_STORAGE=github
   NEXT_PUBLIC_KEYSTATIC_GITHUB_REPO=<owner>/<repo>
   ```
2. Run `npm run dev`, open http://localhost:3000/keystatic and follow the prompt to create the Keystatic GitHub App. It writes `KEYSTATIC_GITHUB_CLIENT_ID`, `KEYSTATIC_GITHUB_CLIENT_SECRET`, `KEYSTATIC_SECRET` and `NEXT_PUBLIC_KEYSTATIC_GITHUB_APP_SLUG` into `.env.local`.
3. In the GitHub App's settings, add `https://<your-domain>/api/keystatic/github/oauth/callback` as a callback URL.
4. Copy all six variables into Vercel (Project Settings, Environment Variables) and redeploy. The admin is then live at `https://<your-domain>/keystatic`.

## 4. Integrations

| Service | Steps |
| --- | --- |
| Resend (contact form) | Create an API key, verify the sending domain, set `RESEND_API_KEY`, `CONTACT_TO_EMAIL` and `CONTACT_FROM_EMAIL` |
| Anthropic (assistant) | Create an API key in the Claude Console, set `ANTHROPIC_API_KEY`. `ANTHROPIC_MODEL` defaults to `claude-haiku-5-5` |
| Cloudflare Turnstile (optional) | Create a widget for the domain, set both Turnstile keys |
| Upstash Redis (optional) | Create a Redis database, copy the REST URL and token |
| Plausible (optional) | Add the site in Plausible, set `NEXT_PUBLIC_PLAUSIBLE_DOMAIN` |

## 5. After launch

- Submit `https://<your-domain>/sitemap.xml` in Google Search Console.
- Check social previews with the LinkedIn Post Inspector.
- Run Lighthouse on the homepage, a case study and an article.
