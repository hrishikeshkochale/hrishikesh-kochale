# 06. Content guide

Open `/keystatic` (locally at http://localhost:3000/keystatic). Every change is saved as a file in `content/`, so it is versioned with the code.

## The switches that matter

| Setting | Where | Effect |
| --- | --- | --- |
| Show sample content | Site settings | Hides every entry marked "Sample entry" across the site, the dashboards and the statistics |
| Visible sections | Site settings | Turns the Journal or the assistant on and off. A hidden section returns a 404 and leaves the navigation and sitemap |
| Status: Draft | Any entry | Drafts show in development with a badge and never appear in production |
| Sample entry | Any entry | Marks an entry as illustrative. Untick it once the entry is real |

## Keeping it current

1. **Experience:** each role has a summary, verifiable achievements, skills, and one *Headline result* (a figure and what it measures) that appears on the Journey and Expertise pages.
2. **Education:** GPA, coursework and research appear on the Journey and Expertise pages.
3. **Projects:** add *How it works, step by step* to draw the pipeline, and *Key figures* (use the qualifier "target" for anything not yet measured). The ProcureIQ case study still needs writing.
4. **Hobbies:** one entry per hobby with an anchor such as `music`, which links from the interest constellation.
5. **Now page:** update it whenever something changes; the date shows on the page and in the footer.
6. **Journal:** once the first article is published, turn Journal on under Site settings, Visible sections.
7. **Location:** the site deliberately shows no location. Leave the location fields on roles and degrees empty unless that changes.

## Writing journal articles

Articles use a rich text editor. Three extra blocks are available:

- **Callout** (note, insight or caution)
- **Bar chart** (comma separated labels and values, rendered as accessible SVG with a data table)
- **Code** blocks are highlighted automatically.

Reading time, search, related articles and social previews are generated from the text.

## What the assistant knows

The assistant only reads published, non-sample entries plus the approved facts. Anything you do not publish, it does not know. It always introduces itself as an AI and never speaks as you.

## Privacy

The site shows no location today; if that changes, use city or region names, never street addresses. Do not publish confidential employer information, client names or internal figures. Photos with location metadata reveal where they were taken; strip it before uploading if that matters.
