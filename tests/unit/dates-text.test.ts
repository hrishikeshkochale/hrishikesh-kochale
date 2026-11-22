import { describe, expect, it } from 'vitest';
import { formatPartialDate, formatRange, parsePartialDate, sortKey } from '@/lib/dates';
import { findEvidence } from '@/lib/evidence';
import { paragraphs, readingTime, slugify } from '@/lib/text';

describe('dates', () => {
  it('parses and formats partial dates without dashes', () => {
    expect(parsePartialDate('2024-08')).toEqual({ year: 2024, month: 8, day: undefined });
    expect(formatPartialDate('2024-08')).toBe('Aug 2024');
    expect(formatPartialDate('2026-11-21', 'long')).toBe('November 21, 2026');
    expect(formatRange('2022', '2023')).toBe('2022 to 2023');
    expect(formatRange('2024', '')).toBe('2024 to present');
    expect(formatRange('2024', null)).not.toMatch(/[\u2013\u2014]/);
    expect(sortKey('2024-08')).toBeGreaterThan(sortKey('2024'));
  });
});

describe('text helpers', () => {
  it('computes reading time, paragraphs and slugs', () => {
    expect(readingTime('word '.repeat(660))).toBe(3);
    expect(paragraphs('One\nline.\n\nTwo.')).toEqual(['One line.', 'Two.']);
    expect(slugify('Résumé & Projects')).toBe('resume-projects');
  });
});

describe('evidence', () => {
  it('matches skills to roles and projects by word stems', () => {
    const evidence = findEvidence('Python', [
      { label: 'Analyst', href: '/work', terms: ['Python automation'] },
      { label: 'Other', href: '/x', terms: ['Excel'] },
    ]);
    expect(evidence).toEqual([{ label: 'Analyst', href: '/work' }]);
  });
});
