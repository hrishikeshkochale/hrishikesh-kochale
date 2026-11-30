import type { LaneSpan } from '@/components/journey/JourneyLanes';
import { sortKey, yearOf } from './dates';

type Edu = {
  slug: string;
  degree: string;
  institution: string;
  institutionDetail?: string | null;
  start?: string | null;
  end?: string | null;
  gpa?: string | null;
  story?: string | null;
  research?: string | null;
  coursework: readonly string[];
};

type Exp = {
  slug: string;
  role: string;
  organization: string;
  organizationNote?: string | null;
  start?: string | null;
  end?: string | null;
  chapter?: string | null;
  summary?: string | null;
  achievements: readonly string[];
  skills: readonly string[];
  headline?: { value?: string | null; label?: string | null } | null;
};

/** "Executive Master of Science in Data Analytics" becomes "Executive MS in Data Analytics". */
export function shortDegree(degree: string): string {
  return degree
    .replace(/^Executive Master of Science in /, 'Executive MS in ')
    .replace(/^Master of Science in /, 'MS in ')
    .replace(/^Bachelor of /, 'B.E. in ');
}

/** "University of Illinois Urbana-Champaign" becomes "Illinois"; "Name (ACRONYM)" becomes the acronym. */
export function shortInstitution(name: string): string {
  const acronym = name.match(/\(([A-Z]{2,})\)/);
  if (acronym) return acronym[1];
  const university = name.match(/^University of (\S+)/);
  if (university) return university[1];
  return name.split(/\s+/)[0];
}

/** "Creative Information Technology, Inc. (CITI)" becomes "CITI"; legal suffixes are dropped. */
export function shortOrganization(name: string): string {
  const acronym = name.match(/\(([A-Z]{2,})\)/);
  if (acronym) return acronym[1];
  return name.replace(/,?\s+(LLC|Inc\.?|Ltd\.?|Corp\.?)$/i, '').trim();
}

/** The part of a title before the first comma or colon: "Business Analyst: Market Research" becomes "Business Analyst". */
export function shortRole(role: string): string {
  return role.split(/[,:]/)[0].trim();
}

export function laneSpans(education: Edu[], experience: Exp[]): LaneSpan[] {
  const edu: LaneSpan[] = education
    .filter((e) => e.start)
    .map((e) => ({
      id: e.slug,
      kind: 'education',
      label: shortDegree(e.degree),
      sub: [shortInstitution(e.institution), e.gpa ? `${e.gpa} GPA` : ''].filter(Boolean).join(', '),
      segments: [{ start: e.start!, end: e.end }],
    }));

  // Consecutive roles at one organization share a label: one company, several bars.
  const work: LaneSpan[] = [];
  for (const x of [...experience].filter((e) => e.start).sort((a, b) => sortKey(a.start) - sortKey(b.start))) {
    const last = work[work.length - 1];
    if (last && last.label === shortOrganization(x.organization)) {
      last.segments.push({ start: x.start!, end: x.end || null });
      last.sub = shortRole(x.role);
      continue;
    }
    work.push({
      id: x.slug,
      kind: 'work',
      label: shortOrganization(x.organization),
      sub: shortRole(x.role),
      segments: [{ start: x.start!, end: x.end || null }],
    });
  }
  return [...edu, ...work];
}

export type JourneyEntry = {
  id: string;
  kind: 'education' | 'work';
  start: string;
  end: string | null;
  title: string;
  organization: string;
  organizationNote?: string | null;
  chapter?: string | null;
  summary?: string | null;
  highlights: string[];
  tags: string[];
  figure?: { value: string; label: string } | null;
  research?: string | null;
};

/** Education and career merged into one story, oldest first. */
export function journeyEntries(education: Edu[], experience: Exp[]): JourneyEntry[] {
  const entries: JourneyEntry[] = [
    ...education
      .filter((e) => e.start)
      .map((e) => ({
        id: e.slug,
        kind: 'education' as const,
        start: e.start!,
        end: e.end || null,
        title: e.degree,
        organization: e.institution,
        organizationNote: e.institutionDetail,
        summary: e.story,
        highlights: [],
        tags: [...e.coursework],
        figure: e.gpa ? { value: e.gpa, label: 'GPA out of 4.0' } : null,
        research: e.research,
      })),
    ...experience
      .filter((x) => x.start)
      .map((x) => ({
        id: x.slug,
        kind: 'work' as const,
        start: x.start!,
        end: x.end || null,
        title: x.role,
        organization: x.organization,
        organizationNote: x.organizationNote,
        chapter: x.chapter,
        summary: x.summary,
        highlights: [...x.achievements],
        tags: [...x.skills],
        figure: x.headline?.value ? { value: x.headline.value, label: x.headline.label ?? '' } : null,
      })),
  ];
  return entries.sort((a, b) => sortKey(a.start) - sortKey(b.start));
}

/** Groups entries under the year they began. */
export function byStartYear(entries: JourneyEntry[]): { year: number; entries: JourneyEntry[] }[] {
  const groups = new Map<number, JourneyEntry[]>();
  for (const e of entries) {
    const y = yearOf(e.start);
    if (y == null) continue;
    groups.set(y, [...(groups.get(y) ?? []), e]);
  }
  return [...groups.entries()].map(([year, list]) => ({ year, entries: list }));
}
