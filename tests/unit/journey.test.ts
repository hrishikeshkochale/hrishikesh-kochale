import { describe, expect, it } from 'vitest';
import { byStartYear, journeyEntries, laneSpans, shortDegree, shortInstitution, shortOrganization, shortRole } from '@/lib/journey';

const education = [
  {
    slug: 'ms',
    degree: 'Master of Science in Technology Management',
    institution: 'University of Illinois Urbana-Champaign',
    start: '2022-08',
    end: '2023-08',
    gpa: '3.76',
    coursework: ['Database Management'],
  },
  {
    slug: 'be',
    degree: 'Bachelor of Mechanical Engineering',
    institution: 'Pimpri Chinchwad College of Engineering (PCCOE)',
    start: '2017-08',
    end: '2021-05',
    gpa: '3.6',
    coursework: [],
  },
];

const experience = [
  { slug: 'citi', role: 'Business Analyst, Market Research', organization: 'Creative Information Technology, Inc. (CITI)', start: '2024-09', end: '', achievements: ['Owned $40M+ in pursuits'], skills: ['RAG'], headline: { value: '~60%', label: 'less review' } },
  { slug: 'ba', role: 'Business Analyst', organization: 'Sandvik Coromant', start: '2021-06', end: '2022-07', achievements: [], skills: [] },
  { slug: 'intern', role: 'Business Analyst Intern', organization: 'Sandvik Coromant', start: '2020-05', end: '2021-05', achievements: [], skills: [] },
  { slug: 'cd', role: 'Business Analyst', organization: 'CodersData LLC', start: '2023-09', end: '2024-08', achievements: [], skills: [] },
];

describe('journey names', () => {
  it('shortens degrees, institutions, organizations and roles', () => {
    expect(shortDegree('Executive Master of Science in Data Analytics')).toBe('Executive MS in Data Analytics');
    expect(shortDegree('Bachelor of Mechanical Engineering')).toBe('B.E. in Mechanical Engineering');
    expect(shortInstitution('University of Illinois Urbana-Champaign')).toBe('Illinois');
    expect(shortInstitution('Pimpri Chinchwad College of Engineering (PCCOE)')).toBe('PCCOE');
    expect(shortInstitution('McDaniel College')).toBe('McDaniel');
    expect(shortOrganization('Creative Information Technology, Inc. (CITI)')).toBe('CITI');
    expect(shortOrganization('CodersData LLC')).toBe('CodersData');
    expect(shortRole('Business Analyst, Market Research and Business Development')).toBe('Business Analyst');
    expect(shortRole('Business Analyst: Market Research & Business Development')).toBe('Business Analyst');
  });
});

describe('journey lanes', () => {
  it('merges consecutive roles at one organization into one labelled span', () => {
    const spans = laneSpans(education, experience);
    const sandvik = spans.find((s) => s.label === 'Sandvik Coromant');
    expect(sandvik?.segments).toHaveLength(2);
    expect(spans.filter((s) => s.kind === 'work').map((s) => s.label)).toEqual(['Sandvik Coromant', 'CodersData', 'CITI']);
    expect(spans.find((s) => s.id === 'ms')?.sub).toBe('Illinois, 3.76 GPA');
  });

  it('orders the story oldest first and groups it by start year', () => {
    const entries = journeyEntries(education, experience);
    expect(entries.map((e) => e.id)).toEqual(['be', 'intern', 'ba', 'ms', 'cd', 'citi']);
    expect(entries.find((e) => e.id === 'ms')?.figure).toEqual({ value: '3.76', label: 'GPA out of 4.0' });
    expect(entries.find((e) => e.id === 'citi')?.end).toBeNull();
    expect(byStartYear(entries).map((g) => g.year)).toEqual([2017, 2020, 2021, 2022, 2023, 2024]);
  });
});
