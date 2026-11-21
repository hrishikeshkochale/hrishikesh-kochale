import 'server-only';
import { cache } from 'react';
import {
  getAchievements,
  getArticles,
  getAssistant,
  getDestinations,
  getEducation,
  getExperience,
  getMusic,
  getNow,
  getProfile,
  getProjects,
  getRecipes,
  getSettings,
  getSkills,
  getSports,
  getTrails,
} from '@/lib/content';
import { formatPartialDate, formatRange } from '@/lib/dates';
import { interests, professionalIdentity } from '@/lib/identity';
import { buildIndex, type Passage } from './bm25';

const real = <T extends { sample?: boolean }>(items: readonly T[] | undefined): T[] => (items ?? []).filter((i) => !i.sample);
const lines = (...parts: (string | null | undefined | false)[]) => parts.filter(Boolean).join('\n');
const bullets = (items: readonly (string | null | undefined)[] | undefined) =>
  (items ?? []).filter(Boolean).map((i) => `- ${i}`).join('\n');

/**
 * Builds the assistant's knowledge base from published, non-sample content only.
 * Samples are never presented as facts about Hrishikesh, even while they are visible on the site.
 */
export const getCorpus = cache(async (): Promise<Passage[]> => {
  const [settings, profile, now, experience, education, skills, achievements, projects, destinations, trails, recipes, music, sports, articles, assistant] =
    await Promise.all([
      getSettings(),
      getProfile(),
      getNow(),
      getExperience(),
      getEducation(),
      getSkills(),
      getAchievements(),
      getProjects(),
      getDestinations(),
      getTrails(),
      getRecipes(),
      getMusic(),
      getSports(),
      getArticles(),
      getAssistant(),
    ]);
  const name = settings.name;
  const passages: Passage[] = [];
  const add = (p: Passage) => passages.push(p);

  const current = real(experience).find((e) => !e.end);
  add({
    id: 'identity',
    title: `About ${name}`,
    url: '/about',
    pinned: true,
    text: lines(
      `${name}. ${settings.roleLine ?? ''}`,
      current ? `Current role: ${current.role} at ${current.organization}.` : '',
      settings.location ? `Based in the ${settings.location}.` : '',
      `How he describes himself: ${professionalIdentity.join(', ')}.`,
      `Education: ${real(education)
        .map((e) => `${e.degree}, ${e.institution} (${formatRange(e.start, e.end)})`)
        .join('; ')}.`,
      `Professional interests: ${interests.filter((i) => i.world === 'professional').map((i) => i.label).join(', ')}.`,
      `Personal interests: ${interests.filter((i) => i.world === 'personal').map((i) => i.label).join(', ')}.`,
      settings.statement ?? '',
    ),
  });

  const channels = [
    'the contact form at /contact (topics: professional opportunities, project, startup, research and creative collaborations, general conversation)',
    settings.email ? `email ${settings.email}` : '',
    settings.linkedin ? `LinkedIn ${settings.linkedin}` : '',
    settings.github ? `GitHub ${settings.github}` : '',
    settings.schedulingUrl ? `a meeting link ${settings.schedulingUrl}` : '',
  ].filter(Boolean);
  add({
    id: 'contact',
    title: 'How to contact him',
    url: '/contact',
    pinned: true,
    text: lines(`Contact options: ${channels.join('; ')}.`, assistant?.contactGuidance ?? ''),
  });

  for (const fact of assistant?.approvedFacts ?? []) {
    if (fact) add({ id: `fact-${passages.length}`, title: 'Approved fact', url: '/about', text: fact });
  }

  if (profile) {
    add({
      id: 'story',
      title: 'His story',
      url: '/about',
      text: lines(
        profile.introduction,
        ...real(profile.chapters).map((c) => `${c.title} (${c.period}): ${c.body}`),
        profile.philosophy ? `Philosophy: ${profile.philosophy}` : '',
        profile.ambitions ? `Ambitions: ${profile.ambitions}` : '',
        profile.aspirations ? `Aspirations: ${profile.aspirations}` : '',
        real(profile.values).length ? `Values: ${real(profile.values).map((v) => `${v.title}: ${v.body}`).join(' ')}` : '',
      ),
    });
  }

  for (const e of real(experience)) {
    add({
      id: `exp-${e.slug}`,
      title: `${e.role} at ${e.organization}`,
      url: '/work',
      text: lines(
        `${e.role}, ${e.organization}${e.location ? `, ${e.location}` : ''} (${formatRange(e.start, e.end)}).`,
        e.organizationNote ? `${e.organization}: ${e.organizationNote}.` : '',
        e.summary,
        bullets(e.responsibilities),
        bullets(e.achievements),
        bullets(e.initiatives),
        e.skills?.length ? `Skills: ${e.skills.join(', ')}.` : '',
      ),
    });
  }

  for (const e of real(education)) {
    add({
      id: `edu-${e.slug}`,
      title: e.degree,
      url: '/work#education',
      text: lines(
        `${e.degree}, ${e.institution}${e.institutionDetail ? ` (${e.institutionDetail})` : ''}, ${e.location}, ${formatRange(e.start, e.end)}.`,
        e.gpa ? `GPA ${e.gpa}.` : '',
        e.story,
        e.research,
        e.coursework?.length ? `Coursework: ${e.coursework.join(', ')}.` : '',
      ),
    });
  }

  add({
    id: 'skills',
    title: 'Technologies and skills',
    url: '/work#capabilities',
    text: skills
      .map((d) => `${d.domain}: ${d.skills.map((s) => (s.context ? `${s.name} (${s.context})` : s.name)).join(', ')}.`)
      .join('\n'),
  });

  if (real(achievements).length) {
    add({
      id: 'achievements',
      title: 'Achievements and milestones',
      url: '/work#achievements',
      text: real(achievements)
        .map((a) => `${a.title}, ${a.issuer} (${formatPartialDate(a.date)}). ${a.description ?? ''}`)
        .join('\n'),
    });
  }

  for (const p of real(projects)) {
    add({
      id: `project-${p.slug}`,
      title: p.title,
      url: `/lab/${p.slug}`,
      text: lines(
        `${p.title}${p.tagline ? `: ${p.tagline}` : ''}`,
        p.stage && p.stage !== 'none' ? `Stage: ${p.stage}.` : '',
        p.role ? `His role: ${p.role}.` : '',
        p.overview,
        p.problem,
        p.solution,
        p.audience,
        p.architecture,
        p.stack?.length ? `Stack: ${p.stack.join(', ')}.` : '',
        p.methodology,
        p.results,
        p.roadmap?.length ? `Roadmap: ${p.roadmap.map((r) => r.item).join('; ')}.` : '',
        !p.overview ? 'A detailed case study has not been published yet.' : '',
      ),
    });
  }

  if (now) {
    add({
      id: 'now',
      title: 'What he is doing now',
      url: '/now',
      text: lines(
        `Last updated ${formatPartialDate(now.updatedOn, 'long')}.`,
        now.building?.length ? `Building: ${now.building.join('; ')}.` : '',
        now.learning?.length ? `Learning: ${now.learning.join('; ')}.` : '',
        now.reading?.length ? `Reading: ${now.reading.join('; ')}.` : '',
        now.listening?.length ? `Listening to: ${now.listening.join('; ')}.` : '',
        now.exploring?.length ? `Exploring: ${now.exploring.join('; ')}.` : '',
        now.professionalInterests?.length ? `Current professional interests: ${now.professionalInterests.join('; ')}.` : '',
        now.personalGoals?.length ? `Personal goals: ${now.personalGoals.join('; ')}.` : '',
        now.experiments?.length ? `Experiments: ${now.experiments.join('; ')}.` : '',
        now.reflection ?? '',
      ),
    });
  }

  for (const d of real(destinations)) {
    add({
      id: `place-${d.slug}`,
      title: d.place,
      url: `/life/travel/${d.slug}`,
      text: lines(
        `${d.place}, ${d.region ? `${d.region}, ` : ''}${d.country}. ${d.kind === 'home' ? 'A place he has lived.' : d.kind === 'wishlist' ? 'On his travel bucket list.' : 'A place he has travelled to.'}`,
        d.from ? `When: ${formatRange(d.from, d.to, 'today')}.` : '',
        d.favorite ? 'One of his favorite destinations.' : '',
        d.headline,
        d.dek,
        d.storyText,
      ),
    });
  }

  for (const t of real(trails)) {
    add({
      id: `trail-${t.slug}`,
      title: t.name,
      url: `/life/hiking/${t.slug}`,
      text: lines(
        `${t.goal ? 'Hiking goal' : 'Hike'}: ${t.name}, ${t.park}, ${t.region}.`,
        t.distance ? `Distance ${t.distance.toFixed(1)} km.` : '',
        t.gain ? `Elevation gain ${Math.round(t.gain)} m.` : '',
        t.journal,
      ),
    });
  }

  for (const r of real(recipes)) {
    add({
      id: `recipe-${r.slug}`,
      title: r.title,
      url: `/life/cooking/${r.slug}`,
      text: lines(`${r.title} (${r.kind}, ${r.cuisine}).`, r.signature ? 'A signature dish.' : '', r.summary, r.story),
    });
  }

  if (music) {
    const influences = real(music.influences);
    const records = real(music.records);
    const recordings = real(music.recordings);
    const text = lines(
      influences.length ? `Musical influences: ${influences.map((i) => i.name).join(', ')}.` : '',
      records.length ? `Records that shaped him: ${records.map((r) => `${r.title} by ${r.artist}`).join('; ')}.` : '',
      recordings.length ? `His own recordings: ${recordings.map((r) => r.title).join('; ')}.` : '',
    );
    if (text) add({ id: 'music', title: 'Music', url: '/life/music', text });
  }

  if (sports) {
    const favorites = real(sports.favorites);
    const text = lines(
      favorites.map((f) => `${f.sport}${f.teams ? `: teams ${f.teams}` : ''}${f.athletes ? `; athletes ${f.athletes}` : ''}.`).join('\n'),
      real(sports.experiences).map((e) => `${e.title} (${e.date}): ${e.story}`).join('\n'),
    );
    if (text) add({ id: 'sports', title: 'Sports', url: '/life/sports', text });
  }

  for (const a of real(articles)) {
    const chunks = a.text.split(/\n(?=[A-Z])/).reduce<string[]>((acc, para) => {
      const last = acc[acc.length - 1];
      if (last && last.length + para.length < 900) acc[acc.length - 1] = `${last}\n${para}`;
      else acc.push(para);
      return acc;
    }, []);
    chunks.forEach((chunk, i) =>
      add({ id: `article-${a.slug}-${i}`, title: a.title, url: `/journal/${a.slug}`, text: i === 0 ? `${a.excerpt}\n${chunk}` : chunk }),
    );
  }

  return passages.filter((p) => p.text.trim().length > 0);
});

export const getIndex = cache(async () => buildIndex(await getCorpus()));
