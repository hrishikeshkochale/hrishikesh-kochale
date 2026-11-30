import { collection, config, fields, singleton } from '@keystatic/core';
import { block, wrapper } from '@keystatic/core/content-components';

/**
 * Content model for the whole site.
 *
 * Every collection entry has:
 *  - status: "published" or "draft". Drafts never render in production.
 *  - sample: marks illustrative content. Samples render with a visible "Sample" badge
 *    and disappear everywhere when "Show sample content" is turned off in Site settings.
 */

const status = fields.select({
  label: 'Status',
  options: [
    { label: 'Published', value: 'published' },
    { label: 'Draft', value: 'draft' },
  ],
  defaultValue: 'published',
});

const sample = fields.checkbox({
  label: 'Sample entry',
  description:
    'Sample content is shown with a "Sample" badge and hidden when "Show sample content" is off. Untick once this entry is real.',
  defaultValue: false,
});

const multiline = (label: string, description?: string) =>
  fields.text({ label, description, multiline: true });

const list = (label: string, itemLabel = 'Item') =>
  fields.array(fields.text({ label: itemLabel }), {
    label,
    itemLabel: (props) => props.value || itemLabel,
  });

const storage =
  process.env.NEXT_PUBLIC_KEYSTATIC_STORAGE === 'github' && process.env.NEXT_PUBLIC_KEYSTATIC_GITHUB_REPO
    ? ({
        kind: 'github',
        repo: process.env.NEXT_PUBLIC_KEYSTATIC_GITHUB_REPO as `${string}/${string}`,
      } as const)
    : ({ kind: 'local' } as const);

const articleBody = fields.markdoc({
  label: 'Body',
  options: {
    image: { directory: 'public/images/journal', publicPath: '/images/journal/' },
  },
  components: {
    callout: wrapper({
      label: 'Callout',
      schema: {
        tone: fields.select({
          label: 'Tone',
          options: [
            { label: 'Note', value: 'note' },
            { label: 'Insight', value: 'insight' },
            { label: 'Caution', value: 'caution' },
          ],
          defaultValue: 'note',
        }),
      },
    }),
    chart: block({
      label: 'Bar chart',
      description: 'A small bar chart. Labels and values are comma separated and must have the same count.',
      schema: {
        title: fields.text({ label: 'Title' }),
        labels: fields.text({ label: 'Labels (comma separated)' }),
        values: fields.text({ label: 'Values (comma separated numbers)' }),
        unit: fields.text({ label: 'Unit (optional)' }),
        source: fields.text({ label: 'Source (optional)' }),
      },
    }),
  },
});

export default config({
  storage,
  ui: {
    brand: { name: 'Hrishikesh Kochale' },
    navigation: {
      Site: ['settings', 'profile', 'hobbies', 'now', 'assistant'],
      Professional: ['experience', 'education', 'skills', 'achievements', 'projects'],
      Journal: ['articles'],
    },
  },
  singletons: {
    settings: singleton({
      label: 'Site settings',
      path: 'content/settings',
      schema: {
        name: fields.text({ label: 'Full name', defaultValue: 'Hrishikesh Kochale' }),
        headlineProfessional: fields.text({ label: 'Headline, first line', defaultValue: 'Building with intelligence.' }),
        headlinePersonal: fields.text({ label: 'Headline, second line', defaultValue: 'Living with curiosity.' }),
        statement: multiline('Supporting statement'),
        narrative: multiline('Central narrative', 'Shown at the end of the identity sequence on the homepage.'),
        roleLine: fields.text({ label: 'Short role line', description: 'Used in search results and social previews.' }),
        portrait: fields.image({ label: 'Portrait', directory: 'public/images/site', publicPath: '/images/site/' }),
        portraitAlt: fields.text({ label: 'Portrait description' }),
        email: fields.text({ label: 'Public email' }),
        linkedin: fields.url({ label: 'LinkedIn URL' }),
        github: fields.url({ label: 'GitHub URL' }),
        socials: fields.array(
          fields.object({ label: fields.text({ label: 'Label' }), url: fields.url({ label: 'URL' }) }),
          { label: 'Other social links', itemLabel: (p) => p.fields.label.value || 'Link' },
        ),
        schedulingUrl: fields.url({ label: 'Meeting scheduling link (Cal.com, Calendly)' }),
        resumePdf: fields.file({ label: 'Résumé PDF', directory: 'public/files', publicPath: '/files/' }),
        resumeUpdatedOn: fields.date({ label: 'Résumé last updated' }),
        openTo: list('Open to (shown on Work and Contact)', 'Opportunity'),
        showSampleContent: fields.checkbox({
          label: 'Show sample content',
          description: 'Shows entries marked as samples, with a badge. Keep this off on the live site.',
          defaultValue: false,
        }),
        sections: fields.object(
          {
            journal: fields.checkbox({ label: 'Journal', description: 'Turn on once the first article is published.', defaultValue: false }),
            assistant: fields.checkbox({ label: 'Ask Me Anything', defaultValue: true }),
          },
          { label: 'Visible sections' },
        ),
      },
    }),
    profile: singleton({
      label: 'About and story',
      path: 'content/profile',
      schema: {
        introduction: multiline('Introduction'),
        chapters: fields.array(
          fields.object({
            title: fields.text({ label: 'Title' }),
            period: fields.text({ label: 'Period' }),
            body: multiline('Story'),
            sample,
          }),
          { label: 'Story chapters', itemLabel: (p) => p.fields.title.value || 'Chapter' },
        ),
        values: fields.array(
          fields.object({ title: fields.text({ label: 'Value' }), body: multiline('What it means'), sample }),
          { label: 'Values and principles', itemLabel: (p) => p.fields.title.value || 'Value' },
        ),
        philosophy: multiline('Philosophy of life'),
        ambitions: multiline('Ambitions'),
        aspirations: multiline('Future aspirations'),
        curiosities: list('Questions I keep returning to', 'Question'),
        quotes: fields.array(
          fields.object({ text: multiline('Quote'), attribution: fields.text({ label: 'Attribution' }), sample }),
          { label: 'Quotes', itemLabel: (p) => p.fields.attribution.value || 'Quote' },
        ),
        scrapbook: fields.array(
          fields.object({
            image: fields.image({ label: 'Photo', directory: 'public/images/scrapbook', publicPath: '/images/scrapbook/' }),
            caption: fields.text({ label: 'Caption' }),
            date: fields.text({ label: 'Date or year' }),
            reflection: multiline('Reflection'),
            sample,
          }),
          { label: 'Scrapbook', itemLabel: (p) => p.fields.caption.value || 'Memory' },
        ),
      },
    }),
    now: singleton({
      label: 'Now page',
      path: 'content/now',
      schema: {
        updatedOn: fields.date({ label: 'Last updated', validation: { isRequired: true } }),
        building: list('Building'),
        learning: list('Learning'),
        reading: list('Reading'),
        listening: list('Listening to'),
        exploring: list('Exploring (places)'),
        professionalInterests: list('Current professional interests'),
        personalGoals: list('Current personal goals'),
        experiments: list('Ideas I am experimenting with'),
        reflection: multiline('Current reflection', 'A short periodic reflection. Also shown on the homepage.'),
        reflectionDate: fields.date({ label: 'Reflection date' }),
      },
    }),
    hobbies: singleton({
      label: 'Hobbies',
      path: 'content/hobbies',
      schema: {
        intro: multiline('Introduction'),
        items: fields.array(
          fields.object({
            id: fields.text({ label: 'Anchor', description: 'Short lowercase name used in links, for example "music".' }),
            title: fields.text({ label: 'Title' }),
            body: multiline('What it means to me'),
            art: fields.select({
              label: 'Illustration',
              options: [
                { label: 'Waveform (music)', value: 'waveform' },
                { label: 'Map contours (travel)', value: 'contours' },
                { label: 'Peaks (hiking)', value: 'peaks' },
                { label: 'Table (cooking)', value: 'table' },
                { label: 'Pitch (sport)', value: 'pitch' },
              ],
              defaultValue: 'contours',
            }),
          }),
          { label: 'Hobbies', itemLabel: (p) => p.fields.title.value || 'Hobby' },
        ),
      },
    }),
    assistant: singleton({
      label: 'Ask Me Anything',
      path: 'content/assistant',
      schema: {
        enabled: fields.checkbox({ label: 'Enable the assistant', defaultValue: true }),
        approvedFacts: list('Additional approved facts', 'Fact'),
        contactGuidance: multiline('How to contact (shown when visitors ask)'),
        suggestedQuestions: list('Suggested questions', 'Question'),
      },
    }),
  },
  collections: {
    experience: collection({
      label: 'Experience',
      slugField: 'role',
      path: 'content/experience/*',
      columns: ['role', 'organization'],
      schema: {
        role: fields.slug({ name: { label: 'Role' } }),
        organization: fields.text({ label: 'Organization' }),
        organizationNote: fields.text({ label: 'Organization description' }),
        location: fields.text({ label: 'Location' }),
        start: fields.text({ label: 'Start (YYYY or YYYY-MM)' }),
        end: fields.text({ label: 'End (YYYY or YYYY-MM, empty if current)' }),
        chapter: fields.text({ label: 'Chapter title', description: 'A short line that names this stage of growth.' }),
        summary: multiline('Summary'),
        story: multiline('How this role shaped me'),
        responsibilities: list('Responsibilities', 'Responsibility'),
        achievements: list('Achievements and impact (real, verifiable only)', 'Achievement'),
        headline: fields.object(
          { value: fields.text({ label: 'Figure (for example 60%)' }), label: fields.text({ label: 'What it measures' }) },
          { label: 'Headline result', description: 'One figure shown on the journey timeline.' },
        ),
        initiatives: list('Important initiatives', 'Initiative'),
        skills: list('Skills developed', 'Skill'),
        focus: fields.multiselect({
          label: 'Focus areas',
          options: [
            { label: 'Data analytics', value: 'analytics' },
            { label: 'AI and LLM systems', value: 'ai' },
            { label: 'Data engineering', value: 'data-engineering' },
            { label: 'Business intelligence', value: 'bi' },
            { label: 'Market research', value: 'market-research' },
            { label: 'Process automation', value: 'automation' },
            { label: 'Leadership and delivery', value: 'leadership' },
          ],
        }),
        status,
        sample,
      },
    }),
    education: collection({
      label: 'Education',
      slugField: 'degree',
      path: 'content/education/*',
      schema: {
        degree: fields.slug({ name: { label: 'Degree' } }),
        institution: fields.text({ label: 'Institution' }),
        institutionDetail: fields.text({ label: 'College or campus' }),
        location: fields.text({ label: 'Location' }),
        start: fields.text({ label: 'Start (YYYY-MM)' }),
        end: fields.text({ label: 'End (YYYY-MM)' }),
        gpa: fields.text({ label: 'GPA (optional)' }),
        specialization: fields.text({ label: 'Specialization' }),
        story: multiline('What this chapter meant'),
        research: multiline('Research or capstone'),
        coursework: list('Relevant coursework', 'Course'),
        status,
        sample,
      },
    }),
    skills: collection({
      label: 'Capability map',
      slugField: 'domain',
      path: 'content/skills/*',
      schema: {
        domain: fields.slug({ name: { label: 'Domain' } }),
        order: fields.integer({ label: 'Order', defaultValue: 1 }),
        description: multiline('What this domain means in practice'),
        skills: fields.array(
          fields.object({
            name: fields.text({ label: 'Skill' }),
            context: fields.text({ label: 'Where it shows up' }),
          }),
          { label: 'Skills', itemLabel: (p) => p.fields.name.value || 'Skill' },
        ),
        status,
      },
    }),
    achievements: collection({
      label: 'Achievements',
      slugField: 'title',
      path: 'content/achievements/*',
      schema: {
        title: fields.slug({ name: { label: 'Title' } }),
        date: fields.text({ label: 'Date (YYYY or YYYY-MM)' }),
        kind: fields.select({
          label: 'Kind',
          options: [
            { label: 'Milestone', value: 'milestone' },
            { label: 'Certification', value: 'certification' },
            { label: 'Award', value: 'award' },
            { label: 'Publication', value: 'publication' },
          ],
          defaultValue: 'milestone',
        }),
        issuer: fields.text({ label: 'Issuer or institution' }),
        description: multiline('Description'),
        url: fields.url({ label: 'Verification link' }),
        status,
        sample,
      },
    }),
    projects: collection({
      label: 'Projects',
      slugField: 'title',
      path: 'content/projects/*',
      columns: ['title', 'year'],
      schema: {
        title: fields.slug({ name: { label: 'Title' } }),
        tagline: fields.text({ label: 'One-line summary' }),
        year: fields.text({ label: 'Year' }),
        stage: fields.select({
          label: 'Stage',
          options: [
            { label: 'Not shown', value: 'none' },
            { label: 'Concept', value: 'concept' },
            { label: 'Proof of concept', value: 'poc' },
            { label: 'Building', value: 'building' },
            { label: 'In data testing', value: 'testing' },
            { label: 'Live', value: 'live' },
            { label: 'Completed', value: 'completed' },
          ],
          defaultValue: 'none',
        }),
        categories: fields.multiselect({
          label: 'Categories',
          options: [
            { label: 'AI', value: 'ai' },
            { label: 'Data analytics', value: 'analytics' },
            { label: 'Automation', value: 'automation' },
            { label: 'Research', value: 'research' },
            { label: 'Business strategy', value: 'strategy' },
            { label: 'Machine learning', value: 'ml' },
            { label: 'Product', value: 'product' },
            { label: 'Experimental', value: 'experimental' },
          ],
        }),
        context: fields.select({
          label: 'Context',
          options: [
            { label: 'Not shown', value: 'none' },
            { label: 'Personal', value: 'personal' },
            { label: 'Professional', value: 'professional' },
            { label: 'Academic', value: 'academic' },
            { label: 'Entrepreneurial', value: 'entrepreneurial' },
          ],
          defaultValue: 'none',
        }),
        featured: fields.checkbox({ label: 'Feature on homepage', defaultValue: false }),
        order: fields.integer({ label: 'Order', defaultValue: 10 }),
        role: fields.text({ label: 'My role' }),
        cover: fields.image({ label: 'Cover image', directory: 'public/images/projects', publicPath: '/images/projects/' }),
        overview: multiline('Project overview'),
        problem: multiline('Problem statement'),
        whyItMatters: multiline('Why the problem matters'),
        solution: multiline('Proposed solution'),
        audience: multiline('Target audience'),
        architecture: multiline('Technical architecture'),
        stack: list('Technology stack', 'Technology'),
        pipeline: list('How it works, step by step', 'Step'),
        capabilities: fields.array(
          fields.object({ name: fields.text({ label: 'Capability' }), detail: fields.text({ label: 'What it does', multiline: true }) }),
          { label: 'Core capabilities', itemLabel: (p) => p.fields.name.value || 'Capability' },
        ),
        metrics: fields.array(
          fields.object({ value: fields.text({ label: 'Figure' }), label: fields.text({ label: 'What it measures' }), note: fields.text({ label: 'Qualifier (for example "target")' }) }),
          { label: 'Key figures', itemLabel: (p) => `${p.fields.value.value} ${p.fields.label.value}`.trim() || 'Figure' },
        ),
        methodology: multiline('Methodology'),
        gallery: fields.array(
          fields.object({
            image: fields.image({ label: 'Image', directory: 'public/images/projects', publicPath: '/images/projects/' }),
            caption: fields.text({ label: 'Caption' }),
          }),
          { label: 'Screenshots and demonstrations', itemLabel: (p) => p.fields.caption.value || 'Screenshot' },
        ),
        challenges: multiline('Challenges'),
        lessons: multiline('Lessons learned'),
        results: multiline('Results and impact (real, verifiable only)'),
        roadmap: fields.array(
          fields.object({ item: fields.text({ label: 'Milestone' }), done: fields.checkbox({ label: 'Done', defaultValue: false }) }),
          { label: 'Future roadmap', itemLabel: (p) => p.fields.item.value || 'Milestone' },
        ),
        repoUrl: fields.url({ label: 'GitHub repository' }),
        demoUrl: fields.url({ label: 'Live demonstration' }),
        embedUrl: fields.url({
          label: 'Embeddable demo or dashboard URL',
          description: 'Shown inline in an iframe (for example a public Power BI, Tableau or Streamlit link).',
        }),
        status,
        sample,
      },
    }),
    articles: collection({
      label: 'Journal articles',
      slugField: 'title',
      path: 'content/articles/*',
      format: { contentField: 'body' },
      entryLayout: 'content',
      columns: ['title', 'publishedOn'],
      schema: {
        title: fields.slug({ name: { label: 'Title' } }),
        excerpt: multiline('Excerpt'),
        category: fields.select({
          label: 'Category',
          options: [
            { label: 'Artificial intelligence', value: 'ai' },
            { label: 'Technology trends', value: 'technology' },
            { label: 'Business ideas', value: 'business' },
            { label: 'Market observations', value: 'markets' },
            { label: 'Startup concepts', value: 'startups' },
            { label: 'Research', value: 'research' },
            { label: 'Reflections', value: 'reflections' },
            { label: 'Travel', value: 'travel' },
            { label: 'Life lessons', value: 'lessons' },
            { label: 'Books and learning', value: 'books' },
          ],
          defaultValue: 'ai',
        }),
        tags: list('Tags', 'Tag'),
        publishedOn: fields.date({ label: 'Published on', validation: { isRequired: true } }),
        updatedOn: fields.date({ label: 'Updated on' }),
        cover: fields.image({ label: 'Cover image', directory: 'public/images/journal', publicPath: '/images/journal/' }),
        featured: fields.checkbox({ label: 'Featured', defaultValue: false }),
        body: articleBody,
        status,
        sample,
      },
    }),
  },
});
