# 02. Information architecture

## Sitemap

```
/                         Home: hero with portrait and journey strip, selected projects, AI path, identity words, two worlds, Now
/about                    The story behind the name: chapters, how I work
/journey                  Education and career on one timeline, oldest first, filterable
/work                     Expertise: results in numbers, AI path, technical toolkit, leadership, degrees
/work/resume              Interactive and print-friendly résumé
/projects                 Products in progress, then models and analysis
/projects/[slug]          Case study with a step-by-step pipeline and key figures
/hobbies                  One page for music and singing, travel, hiking, cooking and sport, plus the interest constellation
/journal                  Hidden until the first article is published (Site settings, Visible sections)
/journal/[slug]           Article
/now                      What I'm up to now (linked from the footer)
/contact                  Good things begin with a conversation
/keystatic                Content admin (authenticated in production)
/api/ask                  Ask Me Anything endpoint
/api/contact              Contact form endpoint
/sitemap.xml, /robots.txt, /opengraph-image
```

Primary navigation: About, Journey, Expertise, Projects, Hobbies, Contact (Journal appears when its section is on).

Old addresses redirect permanently: `/lab` to `/projects`, `/life/*` to `/hobbies`, `/life-in-data` to `/journey`.

## User journeys

**Recruiter (two clicks to everything).** Home → Expertise (results, skills, degrees, résumé) or Home → Journey (every role and degree with GPA). The résumé is one keystroke away in the command palette.

**Hiring manager with a job description.** Any page → Ask Me Anything → paste the job description → grounded relevance summary with links to the evidence pages.

**Technical reviewer.** Home → Selected projects → a case study, where the pipeline, stack, figures and methodology sit above the fold.

**Collaborator or founder.** Home → "I'm here to collaborate with you" → Contact with the collaboration pathway preselected.

**Curious visitor.** Home → identity words → two worlds → Hobbies.

## Page hierarchy

1. Opening spread: title in Archivo, one-paragraph standfirst in Newsreader, marginalia (counts, GPAs, last updated).
2. Body: the page's interactive core (timeline, capability map, pipeline, constellation).
3. Continuation: related content and the visitor's next step.

## Content priorities

Everything on the site is real and comes from Hrishikesh: résumés, the Snout&About proof-of-concept document, and his stated interests. There is no sample content. Location is intentionally not shown anywhere.
