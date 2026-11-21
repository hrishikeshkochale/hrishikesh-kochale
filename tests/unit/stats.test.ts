import { describe, expect, it } from 'vitest';
import { hikingStats, predictionStats, travelStats } from '@/lib/stats';

describe('travel statistics', () => {
  const places = [
    { place: 'Pune', country: 'India', kind: 'home', latitude: 18.52, longitude: 73.86, from: '2017', sample: false },
    { place: 'Washington', country: 'United States of America', kind: 'home', latitude: 38.9, longitude: -77.04, from: '', sample: false },
    { place: 'Lisbon', country: 'Portugal', kind: 'journey', latitude: 38.72, longitude: -9.14, from: '2025', sample: true },
    { place: 'Kyoto', country: 'Japan', kind: 'wishlist', latitude: 35.01, longitude: 135.77, from: '', sample: false },
  ];

  it('counts countries from visited places only', () => {
    const s = travelStats(places);
    expect(s.countries.value).toBe(3);
    expect(s.countryNames).not.toContain('Japan');
    expect(s.wishlist.value).toBe(1);
  });

  it('measures the furthest journey from the current home and flags samples', () => {
    const s = travelStats(places);
    expect(s.furthest.value?.place).toBe('Lisbon');
    expect(Math.round(s.furthest.value!.km)).toBeGreaterThan(5600);
    expect(s.furthest.includesSamples).toBe(true);
  });
});

describe('hiking statistics', () => {
  it('sums completed trails and excludes goals', () => {
    const s = hikingStats([
      { goal: false, distance: 10, gain: 500, maxEle: 1000 },
      { goal: false, distance: 5, gain: 100, maxEle: 400 },
      { goal: true, distance: 60, gain: 3000, maxEle: 3000 },
    ]);
    expect(s.completed.value).toBe(2);
    expect(s.distanceKm.value).toBe(15);
    expect(s.highestM.value).toBe(1000);
    expect(s.goals.value).toBe(1);
  });
});

describe('prediction statistics', () => {
  it('computes accuracy and Brier score over resolved predictions', () => {
    const s = predictionStats([
      { confidence: 80, outcome: 'correct' },
      { confidence: 60, outcome: 'incorrect' },
      { confidence: 70, outcome: 'pending' },
    ]);
    expect(s.resolved.value).toBe(2);
    expect(s.accuracy.value).toBe(0.5);
    // ((0.8 - 1)^2 + (0.6 - 0)^2) / 2 = 0.2
    expect(s.brier.value).toBeCloseTo(0.2);
  });

  it('returns null scores when nothing is resolved', () => {
    const s = predictionStats([{ confidence: 60, outcome: 'pending' }]);
    expect(s.accuracy.value).toBeNull();
    expect(s.brier.value).toBeNull();
  });
});
