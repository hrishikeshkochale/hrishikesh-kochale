# 06. Content guide

Open `/keystatic` (locally at http://localhost:3000/keystatic). Every change is saved as a file in `content/`, so it is versioned with the code.

## The switches that matter

| Setting | Where | Effect |
| --- | --- | --- |
| Show sample content | Site settings | Hides every entry marked "Sample entry" across the site, the dashboards and the statistics |
| Visible sections | Site settings | Turns Music, Travel, Hiking, Cooking, Sports, Journal, A Life in Data or the assistant on and off. A hidden section returns a 404 and leaves the navigation and sitemap |
| Status: Draft | Any entry | Drafts show in development with a badge and never appear in production |
| Sample entry | Any entry | Marks an entry as illustrative. Untick it once the entry is real |

## First pass checklist

1. **Site settings:** upload a portrait (4:5 works best) and add its description, the résumé PDF and its date, public email, LinkedIn, GitHub and an optional scheduling link.
2. **Experience:** confirm the start year at CITI and add real highlights to each role. Only add achievements that can be verified.
3. **Projects:** write the case study sections for ProcureIQ, the MLB project, the GenAI proposal automation project and the others. Empty sections are hidden, and a project without an overview shows "Case study in preparation".
4. **Destinations:** add real trips with coordinates (right-click a place in Google Maps to copy them). Use the country name exactly as it appears on world maps, for example "United States of America".
5. **Trails:** upload GPX files where possible. Distance, elevation gain, high point, the profile and the route outline are calculated automatically.
6. **Music:** upload recordings (MP3 or M4A) you have the rights to share, and paste Spotify, Apple Music or YouTube playlist links.
7. **Now page:** update it whenever something changes; the date shows on the page and in the footer.
8. **Assistant:** add any extra facts you are happy for the assistant to share under Ask Me Anything, Additional approved facts.
9. Turn off **Show sample content**.

## Writing journal articles

Articles use a rich text editor. Three extra blocks are available:

- **Callout** (note, insight or caution)
- **Bar chart** (comma separated labels and values, rendered as accessible SVG with a data table)
- **Code** blocks are highlighted automatically.

Reading time, search, related articles and social previews are generated from the text.

## What the assistant knows

The assistant only reads published, non-sample entries plus the approved facts. Anything you do not publish, it does not know. It always introduces itself as an AI and never speaks as you.

## Privacy

Use city or region names, never street addresses. Do not publish confidential employer information, client names or internal figures. Photos with location metadata reveal where they were taken; strip it before uploading if that matters.
