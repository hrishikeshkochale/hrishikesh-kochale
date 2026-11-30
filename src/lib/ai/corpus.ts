import 'server-only';
import { cache } from 'react';
import {
  getAchievements,
  getArticles,
  getAssistant,
  getEducation,
  getExperience,
  getHobbies,
  getNow,
  getProfile,
  getProjects,
  getSettings,
  getSkills,
} from '@/lib/content';
import { aiPath } from '@/lib/ai-path';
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
  const [settings, profile, now, experience, education, skills, achievements, projects, hobbies, articles, assistant] = await Promise.all([
    getSettings(),
    getProfile(),
    getNow(),
    getExperience(),
    getEducation(),
    getSkills(),
    getAchievements(),
    getProjects(),
    getHobbies(),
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
      `How he describes himself: ${professionalIdentity.join(', ')}.`,
      `Education: ${real(education)
        .map((e) => `${e.degree}, ${e.institution} (${formatRange(e.start, e.end)}${e.gpa ? `, GPA ${e.gpa} out of 4.0` : ''})`)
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
      url: `/journey#${e.slug}`,
      text: lines(
        `${e.role}, ${e.organization} (${formatRange(e.start, e.end)}).`,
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
      url: `/journey#${e.slug}`,
      text: lines(
        `${e.degree}, ${e.institution}${e.institutionDetail ? ` (${e.institutionDetail})` : ''}, ${formatRange(e.start, e.end)}.`,
        e.gpa ? `GPA ${e.gpa} out of 4.0.` : '',
        e.story,
        e.research,
        e.coursework?.length ? `Coursework: ${e.coursework.join(', ')}.` : '',
      ),
    });
  }

  add({
    id: 'ai-path',
    title: 'How his AI work grew',
    url: '/work#ai-path',
    text: aiPath.map((s, i) => `${i + 1}. ${s.stage} (${s.when}): ${s.title}. ${s.detail} ${s.figure.value} ${s.figure.label}.`).join('\n'),
  });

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
      url: '/work#education',
      text: real(achievements)
        .map((a) => `${a.title}, ${a.issuer} (${formatPartialDate(a.date)}). ${a.description ?? ''}`)
        .join('\n'),
    });
  }

  for (const p of real(projects)) {
    add({
      id: `project-${p.slug}`,
      title: p.title,
      url: `/projects/${p.slug}`,
      text: lines(
        `${p.title}${p.tagline ? `: ${p.tagline}` : ''}`,
        p.stage && p.stage !== 'none' ? `Stage: ${p.stage === 'poc' ? 'proof of concept, not yet a running service' : p.stage === 'testing' ? 'concept being built, now in data testing' : p.stage}.` : '',
        p.role ? `His role: ${p.role}.` : '',
        p.overview,
        p.problem,
        p.solution,
        p.audience,
        p.architecture,
        p.stack?.length ? `Stack: ${p.stack.join(', ')}.` : '',
        p.pipeline?.length ? `How it works: ${p.pipeline.join(', then ')}.` : '',
        p.capabilities?.length ? `Capabilities: ${p.capabilities.map((c) => `${c.name}: ${c.detail}`).join(' ')}` : '',
        p.metrics?.length ? `Key figures: ${p.metrics.map((m) => `${m.value} ${m.label}${m.note ? ` (${m.note})` : ''}`).join('; ')}.` : '',
        p.challenges,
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

  if (hobbies?.items.length) {
    add({
      id: 'hobbies',
      title: 'Hobbies',
      url: '/hobbies',
      text: lines(hobbies.intro, ...hobbies.items.map((h) => `${h.title}: ${h.body}`)),
    });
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
