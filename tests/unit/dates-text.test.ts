import { describe, expect, it } from 'vitest';
import { formatPartialDate, formatRange, parsePartialDate, sortKey } from '@/lib/dates';
import { haversineKm } from '@/lib/geo';
import { paragraphs, readingTime, slugify } from '@/lib/text';
import { findEvidence } from '@/lib/evidence';
import { embedUrl } from '@/lib/embeds';
import { buildTimeline } from '@/lib/timeline';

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

describe('text and geo helpers', () => {
  it('computes reading time, paragraphs and slugs', () => {
    expect(readingTime('word '.repeat(660))).toBe(3);
    expect(paragraphs('One\nline.\n\nTwo.')).toEqual(['One line.', 'Two.']);
    expect(slugify('Résumé & Projects')).toBe('resume-projects');
  });

  it('measures great-circle distance', () => {
    // Washington, DC to Lisbon is roughly 5,750 km.
    const km = haversineKm({ lat: 38.9, lng: -77.04 }, { lat: 38.72, lng: -9.14 });
    expect(km).toBeGreaterThan(5600);
    expect(km).toBeLessThan(5900);
  });
});

describe('evidence, embeds and timeline', () => {
  it('matches skills to roles and projects by word stems', () => {
    const evidence = findEvidence('Python', [
      { label: 'Analyst', href: '/work', terms: ['Python automation'] },
      { label: 'Other', href: '/x', terms: ['Excel'] },
    ]);
    expect(evidence).toEqual([{ label: 'Analyst', href: '/work' }]);
  });

  it('builds embed URLs only for supported platforms', () => {
    expect(embedUrl('spotify', 'https://open.spotify.com/playlist/abc123?si=x')).toBe('https://open.spotify.com/embed/playlist/abc123');
    expect(embedUrl('youtube', 'https://www.youtube.com/playlist?list=PL1')).toBe('https://www.youtube-nocookie.com/embed/videoseries?list=PL1');
    expect(embedUrl('spotify', 'https://evil.example/playlist/1')).toBeNull();
  });

  it('orders timeline events chronologically', () => {
    const events = buildTimeline({
      education: [{ slug: 'b', degree: 'BE', institution: 'U', start: '2017', end: '2021' }],
      experience: [{ slug: 'x', role: 'Analyst', organization: 'Org', start: '2024' }],
      achievements: [],
      moments: [],
      destinations: [{ slug: 'p', place: 'Pune', kind: 'home', from: '2017-06' }],
      projects: [],
    });
    expect(events.map((e) => e.id)).toEqual(['edu-start-b', 'place-p', 'exp-x']);
  });
});
