# 02. Information architecture

## Sitemap

```
/                         Home
/about                    The story behind the name
/work                     Ideas into Impact
/work/resume              Interactive and print-friendly résumé
/lab                      The Innovation Lab (filterable)
/lab/[slug]               Project case study
/life                     Outside the Algorithm
/life/music               The Sound Room
/life/travel              The World Through My Eyes
/life/travel/[slug]       Travel story
/life/hiking              Beyond the Horizon
/life/hiking/[slug]       Trail journal
/life/cooking             The Experimental Kitchen
/life/cooking/[slug]      Recipe
/life/sports              The Competitive Spirit
/journal                  The Curious Mind
/journal/[slug]           Article
/now                      What I'm Up To Now
/life-in-data             A Life in Data
/contact                  Good things begin with a conversation
/keystatic                Content admin (authenticated in production)
/api/ask                  Ask Me Anything endpoint
/api/contact              Contact form endpoint
/sitemap.xml, /robots.txt, /opengraph-image
```

Primary navigation: Home, About, Work, Innovation Lab, Life (Music, Travel, Hiking, Cooking, Sports), Journal, Now, Contact.

## User journeys

**Recruiter (two clicks to everything).** Home → Work (experience, education, skills, résumé download, contact link in the header). Résumé is also one keystroke away in the command palette (`⌘K`, "Résumé").

**Hiring manager with a job description.** Any page → Ask Me Anything → paste the job description → grounded relevance summary with links to the evidence pages.

**Collaborator or founder.** Home → "I'm here to collaborate" → Contact with the collaboration pathway preselected.

**Curious visitor.** Home → identity words → two worlds → Life hub → a travel story or recipe → related journal entry.

**Returning visitor.** The intro is skipped automatically; the chosen "I'm here to" intent is remembered and offers a next step at the end of each page.

## Page hierarchy

Every page follows the same three-tier rhythm so the site feels like one publication:

1. Opening spread: title in Newsreader, one-paragraph standfirst, marginalia (dates, counts, last updated).
2. Body: the page's interactive core (timeline, map, player, filter, ledger).
3. Continuation: related content and the visitor's next step.

## Content priorities

Real content (from Hrishikesh): identity, education, roles, skills, interests, project names, current focus. Sample content (clearly flagged): travel journeys, trails, recipes, playlists, journal articles, sports predictions. Samples are controlled by `Show sample content` in Site settings.
