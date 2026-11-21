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
      Site: ['settings', 'profile', 'now', 'assistant'],
      Professional: ['experience', 'education', 'skills', 'achievements', 'projects'],
      Life: ['destinations', 'trails', 'recipes', 'music', 'sports', 'books', 'goals', 'moments'],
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
        location: fields.text({ label: 'Public location', description: 'City or region only.' }),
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
          description: 'Turn off once your own trips, trails, recipes and articles are in. All samples disappear at once.',
          defaultValue: true,
        }),
        sections: fields.object(
          {
            music: fields.checkbox({ label: 'Music', defaultValue: true }),
            travel: fields.checkbox({ label: 'Travel', defaultValue: true }),
            hiking: fields.checkbox({ label: 'Hiking', defaultValue: true }),
            cooking: fields.checkbox({ label: 'Cooking', defaultValue: true }),
            sports: fields.checkbox({ label: 'Sports', defaultValue: true }),
            journal: fields.checkbox({ label: 'Journal', defaultValue: true }),
            lifeInData: fields.checkbox({ label: 'Life in Data', defaultValue: true }),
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
    music: singleton({
      label: 'Music',
      path: 'content/music',
      schema: {
        intro: multiline('Introduction'),
        influences: fields.array(
          fields.object({ name: fields.text({ label: 'Artist' }), note: multiline('Why they matter'), sample }),
          { label: 'Artists and influences', itemLabel: (p) => p.fields.name.value || 'Artist' },
        ),
        records: fields.array(
          fields.object({
            title: fields.text({ label: 'Album or song' }),
            artist: fields.text({ label: 'Artist' }),
            year: fields.integer({ label: 'Year' }),
            story: multiline('The story behind it'),
            sample,
          }),
          { label: 'Records that shaped me', itemLabel: (p) => p.fields.title.value || 'Record' },
        ),
        playlists: fields.array(
          fields.object({
            title: fields.text({ label: 'Title' }),
            platform: fields.select({
              label: 'Platform',
              options: [
                { label: 'Spotify', value: 'spotify' },
                { label: 'Apple Music', value: 'apple' },
                { label: 'YouTube', value: 'youtube' },
              ],
              defaultValue: 'spotify',
            }),
            url: fields.url({ label: 'Share URL' }),
            note: fields.text({ label: 'Note' }),
          }),
          { label: 'Curated playlists', itemLabel: (p) => p.fields.title.value || 'Playlist' },
        ),
        recordings: fields.array(
          fields.object({
            title: fields.text({ label: 'Title' }),
            audio: fields.file({ label: 'Audio file (MP3 or M4A)', directory: 'public/audio', publicPath: '/audio/' }),
            recordedOn: fields.text({ label: 'Recorded (date or year)' }),
            credit: fields.text({ label: 'Original artist or credit' }),
            story: multiline('Story'),
            sample,
          }),
          { label: 'My recordings', itemLabel: (p) => p.fields.title.value || 'Recording' },
        ),
        memories: fields.array(
          fields.object({ title: fields.text({ label: 'Title' }), date: fields.text({ label: 'Date' }), story: multiline('Story'), sample }),
          { label: 'Performances and musical memories', itemLabel: (p) => p.fields.title.value || 'Memory' },
        ),
      },
    }),
    sports: singleton({
      label: 'Sports',
      path: 'content/sports',
      schema: {
        intro: multiline('Introduction'),
        favorites: fields.array(
          fields.object({
            sport: fields.text({ label: 'Sport' }),
            teams: fields.text({ label: 'Teams' }),
            athletes: fields.text({ label: 'Athletes' }),
            note: multiline('Why'),
            sample,
          }),
          { label: 'Favorite sports, teams and athletes', itemLabel: (p) => p.fields.sport.value || 'Sport' },
        ),
        experiences: fields.array(
          fields.object({
            title: fields.text({ label: 'Title' }),
            date: fields.text({ label: 'Date' }),
            venue: fields.text({ label: 'Venue' }),
            kind: fields.select({
              label: 'Kind',
              options: [
                { label: 'Played', value: 'played' },
                { label: 'Match day', value: 'matchday' },
                { label: 'Watched', value: 'watched' },
              ],
              defaultValue: 'matchday',
            }),
            story: multiline('Story'),
            sample,
          }),
          { label: 'Experiences and memorable moments', itemLabel: (p) => p.fields.title.value || 'Moment' },
        ),
        predictions: fields.array(
          fields.object({
            question: fields.text({ label: 'Prediction' }),
            sport: fields.text({ label: 'Sport' }),
            madeOn: fields.date({ label: 'Made on' }),
            confidence: fields.integer({ label: 'Confidence (50 to 99 percent)', defaultValue: 60 }),
            outcome: fields.select({
              label: 'Outcome',
              options: [
                { label: 'Pending', value: 'pending' },
                { label: 'Correct', value: 'correct' },
                { label: 'Incorrect', value: 'incorrect' },
              ],
              defaultValue: 'pending',
            }),
            reasoning: multiline('Reasoning'),
            sample,
          }),
          { label: 'Prediction ledger', itemLabel: (p) => p.fields.question.value || 'Prediction' },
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
        initiatives: list('Important initiatives', 'Initiative'),
        skills: list('Skills developed', 'Skill'),
        focus: fields.multiselect({
          label: 'Focus areas',
          options: [
            { label: 'Market research', value: 'market-research' },
            { label: 'Business development strategy', value: 'bd-strategy' },
            { label: 'Government technology', value: 'govtech' },
            { label: 'Data analytics', value: 'analytics' },
            { label: 'Business intelligence', value: 'bi' },
            { label: 'Competitive intelligence', value: 'competitive-intel' },
            { label: 'Intelligent automation', value: 'automation' },
            { label: 'Project management', value: 'project-management' },
            { label: 'Business analysis', value: 'business-analysis' },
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
    moments: collection({
      label: 'Timeline moments',
      slugField: 'title',
      path: 'content/moments/*',
      schema: {
        title: fields.slug({ name: { label: 'Title' } }),
        date: fields.text({ label: 'Date (YYYY or YYYY-MM)' }),
        world: fields.select({
          label: 'World',
          options: [
            { label: 'Professional', value: 'professional' },
            { label: 'Personal', value: 'personal' },
          ],
          defaultValue: 'personal',
        }),
        description: multiline('Description'),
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
            { label: 'Building', value: 'building' },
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
    destinations: collection({
      label: 'Travel destinations',
      slugField: 'place',
      path: 'content/destinations/*',
      format: { contentField: 'story' },
      columns: ['place', 'country'],
      schema: {
        place: fields.slug({ name: { label: 'Place' } }),
        country: fields.text({ label: 'Country (as on a map, for example "United States of America")' }),
        region: fields.text({ label: 'Region or state' }),
        latitude: fields.number({ label: 'Latitude', validation: { isRequired: true } }),
        longitude: fields.number({ label: 'Longitude', validation: { isRequired: true } }),
        kind: fields.select({
          label: 'Kind',
          options: [
            { label: 'Home base', value: 'home' },
            { label: 'Journey', value: 'journey' },
            { label: 'Bucket list', value: 'wishlist' },
          ],
          defaultValue: 'journey',
        }),
        from: fields.text({ label: 'Visited from (YYYY or YYYY-MM)' }),
        to: fields.text({ label: 'Until (optional)' }),
        headline: fields.text({ label: 'Story headline' }),
        dek: multiline('Standfirst'),
        favorite: fields.checkbox({ label: 'Favorite destination', defaultValue: false }),
        cover: fields.image({ label: 'Cover photo', directory: 'public/images/travel', publicPath: '/images/travel/' }),
        photos: fields.array(
          fields.object({
            image: fields.image({ label: 'Photo', directory: 'public/images/travel', publicPath: '/images/travel/' }),
            caption: fields.text({ label: 'Caption' }),
          }),
          { label: 'Photographs', itemLabel: (p) => p.fields.caption.value || 'Photo' },
        ),
        culture: multiline('Cultural experiences'),
        recommendations: fields.array(
          fields.object({ name: fields.text({ label: 'Name' }), note: fields.text({ label: 'Why' }) }),
          { label: 'Recommendations', itemLabel: (p) => p.fields.name.value || 'Recommendation' },
        ),
        story: fields.markdoc({
          label: 'Story',
          options: { image: { directory: 'public/images/travel', publicPath: '/images/travel/' } },
        }),
        status,
        sample,
      },
    }),
    trails: collection({
      label: 'Hiking trails',
      slugField: 'name',
      path: 'content/trails/*',
      columns: ['name', 'park'],
      schema: {
        name: fields.slug({ name: { label: 'Trail' } }),
        park: fields.text({ label: 'Park or area' }),
        region: fields.text({ label: 'Region' }),
        date: fields.text({ label: 'Hiked on (YYYY-MM-DD, empty for a future goal)' }),
        goal: fields.checkbox({ label: 'Future hiking goal', defaultValue: false }),
        difficulty: fields.select({
          label: 'Difficulty',
          options: [
            { label: 'Easy', value: 'easy' },
            { label: 'Moderate', value: 'moderate' },
            { label: 'Hard', value: 'hard' },
            { label: 'Strenuous', value: 'strenuous' },
          ],
          defaultValue: 'moderate',
        }),
        gpx: fields.file({
          label: 'GPX track',
          description: 'Upload a GPX file and distance, elevation gain, profile and route are calculated automatically.',
          directory: 'public/gpx',
          publicPath: '/gpx/',
        }),
        distanceKm: fields.number({ label: 'Distance in km (used when no GPX)' }),
        gainM: fields.number({ label: 'Elevation gain in m (used when no GPX)' }),
        profile: fields.text({
          label: 'Elevation profile in m (used when no GPX)',
          description: 'Comma separated elevations sampled evenly along the trail.',
          multiline: true,
        }),
        hours: fields.number({ label: 'Moving time (hours)' }),
        cover: fields.image({ label: 'Cover photo', directory: 'public/images/trails', publicPath: '/images/trails/' }),
        photos: fields.array(
          fields.object({
            image: fields.image({ label: 'Photo', directory: 'public/images/trails', publicPath: '/images/trails/' }),
            caption: fields.text({ label: 'Caption' }),
          }),
          { label: 'Trail photographs', itemLabel: (p) => p.fields.caption.value || 'Photo' },
        ),
        journal: multiline('Hiking journal'),
        status,
        sample,
      },
    }),
    recipes: collection({
      label: 'Recipes',
      slugField: 'title',
      path: 'content/recipes/*',
      schema: {
        title: fields.slug({ name: { label: 'Title' } }),
        kind: fields.select({
          label: 'Kind',
          options: [
            { label: 'Dish', value: 'dish' },
            { label: 'Cocktail', value: 'cocktail' },
            { label: 'Dessert', value: 'dessert' },
            { label: 'Bread', value: 'bread' },
          ],
          defaultValue: 'dish',
        }),
        cuisine: fields.text({ label: 'Cuisine' }),
        signature: fields.checkbox({ label: 'Signature dish', defaultValue: false }),
        experiment: fields.checkbox({ label: 'Still experimenting', defaultValue: false }),
        summary: multiline('Summary'),
        story: multiline('The story behind it'),
        servings: fields.integer({ label: 'Servings', defaultValue: 2 }),
        prepMinutes: fields.integer({ label: 'Prep time (minutes)' }),
        cookMinutes: fields.integer({ label: 'Cook time (minutes)' }),
        photo: fields.image({ label: 'Photo', directory: 'public/images/recipes', publicPath: '/images/recipes/' }),
        ingredients: fields.array(
          fields.object({
            group: fields.text({ label: 'Group (optional)' }),
            amount: fields.number({ label: 'Amount' }),
            unit: fields.text({ label: 'Unit' }),
            item: fields.text({ label: 'Ingredient' }),
            note: fields.text({ label: 'Note' }),
          }),
          { label: 'Ingredients', itemLabel: (p) => p.fields.item.value || 'Ingredient' },
        ),
        steps: list('Method', 'Step'),
        tips: multiline('Notes and variations'),
        status,
        sample,
      },
    }),
    books: collection({
      label: 'Books',
      slugField: 'title',
      path: 'content/books/*',
      schema: {
        title: fields.slug({ name: { label: 'Title' } }),
        author: fields.text({ label: 'Author' }),
        state: fields.select({
          label: 'Reading status',
          options: [
            { label: 'Reading', value: 'reading' },
            { label: 'Finished', value: 'finished' },
            { label: 'Up next', value: 'next' },
          ],
          defaultValue: 'reading',
        }),
        finishedOn: fields.text({ label: 'Finished (YYYY-MM)' }),
        note: multiline('Takeaway'),
        status,
        sample,
      },
    }),
    goals: collection({
      label: 'Learning and life goals',
      slugField: 'title',
      path: 'content/goals/*',
      schema: {
        title: fields.slug({ name: { label: 'Goal' } }),
        area: fields.select({
          label: 'Area',
          options: [
            { label: 'Learning', value: 'learning' },
            { label: 'Professional', value: 'professional' },
            { label: 'Personal', value: 'personal' },
            { label: 'Adventure', value: 'adventure' },
          ],
          defaultValue: 'learning',
        }),
        achieved: fields.checkbox({ label: 'Achieved', defaultValue: false }),
        achievedOn: fields.text({ label: 'Achieved on (YYYY-MM)' }),
        note: multiline('Note'),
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
