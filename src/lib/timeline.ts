import { formatPartialDate, sortKey, yearOf } from './dates';

export type TimelineEvent = {
  id: string;
  date: string;
  label: string;
  title: string;
  detail?: string;
  world: 'professional' | 'personal' | 'education';
  href?: string;
  sample?: boolean;
};

type Edu = { slug: string; degree: string; institution: string; start?: string | null; end?: string | null; sample?: boolean };
type Exp = { slug: string; role: string; organization: string; start?: string | null; end?: string | null; sample?: boolean; summary?: string | null };
type Ach = { slug: string; title: string; date?: string | null; issuer?: string | null; description?: string | null; sample?: boolean };
type Mom = { slug: string; title: string; date?: string | null; world: string; description?: string | null; sample?: boolean };
type Place = { slug: string; place: string; kind: string; from?: string | null; sample?: boolean; headline?: string | null };
type Proj = { slug: string; title: string; year?: string | null; tagline?: string | null; sample?: boolean };

/** Merges every dated thing on the site into one chronological story. */
export function buildTimeline(input: {
  education: Edu[];
  experience: Exp[];
  achievements: Ach[];
  moments: Mom[];
  destinations: Place[];
  projects: Proj[];
}): TimelineEvent[] {
  const events: TimelineEvent[] = [];
  for (const e of input.education) {
    if (e.start) events.push({ id: `edu-start-${e.slug}`, date: e.start, label: formatPartialDate(e.start), title: `Began the ${e.degree}`, detail: e.institution, world: 'education', href: '/work#education', sample: e.sample });
  }
  for (const a of input.achievements) {
    if (a.date) events.push({ id: `ach-${a.slug}`, date: a.date, label: formatPartialDate(a.date), title: a.title, detail: [a.issuer, a.description].filter(Boolean).join('. '), world: 'education', href: '/work#achievements', sample: a.sample });
  }
  for (const x of input.experience) {
    if (x.start) events.push({ id: `exp-${x.slug}`, date: x.start, label: formatPartialDate(x.start), title: `${x.role}, ${x.organization}`, detail: x.summary ?? undefined, world: 'professional', href: '/work#experience', sample: x.sample });
  }
  for (const m of input.moments) {
    if (m.date) events.push({ id: `mom-${m.slug}`, date: m.date, label: formatPartialDate(m.date), title: m.title, detail: m.description ?? undefined, world: m.world === 'professional' ? 'professional' : 'personal', sample: m.sample });
  }
  for (const d of input.destinations) {
    if (d.from && d.kind !== 'wishlist') {
      events.push({
        id: `place-${d.slug}`,
        date: d.from,
        label: formatPartialDate(d.from),
        title: d.kind === 'home' ? `Home: ${d.place}` : `Travelled to ${d.place}`,
        detail: d.headline ?? undefined,
        world: 'personal',
        href: `/life/travel/${d.slug}`,
        sample: d.sample,
      });
    }
  }
  for (const p of input.projects) {
    if (p.year) events.push({ id: `proj-${p.slug}`, date: p.year, label: p.year, title: `Started ${p.title}`, detail: p.tagline ?? undefined, world: 'professional', href: `/lab/${p.slug}`, sample: p.sample });
  }
  return events.sort((a, b) => sortKey(a.date) - sortKey(b.date));
}

export function yearsOf(events: TimelineEvent[]): number[] {
  return [...new Set(events.map((e) => yearOf(e.date)).filter((y): y is number => y !== null))].sort((a, b) => a - b);
}
