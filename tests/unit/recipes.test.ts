import { describe, expect, it } from 'vitest';
import { formatAmount, formatDuration, formatUnit, scaleAmount } from '@/lib/recipes';

describe('recipe scaling', () => {
  it('scales amounts proportionally to servings', () => {
    expect(scaleAmount(200, 2, 4)).toBe(400);
    expect(scaleAmount(0.5, 2, 3)).toBeCloseTo(0.75);
  });

  it('formats kitchen units as fractions', () => {
    expect(formatAmount(0.5, 'cup')).toBe('½');
    expect(formatAmount(1.25, 'tbsp')).toBe('1¼');
    expect(formatAmount(0.333, 'tsp')).toBe('⅓');
    expect(formatAmount(2, 'clove')).toBe('2');
  });

  it('rounds metric amounts sensibly', () => {
    expect(formatAmount(450, 'g')).toBe('450');
    expect(formatAmount(133.3, 'g')).toBe('135');
    expect(formatAmount(7.5, 'ml')).toBe('7.5');
  });

  it('pluralizes units and formats durations', () => {
    expect(formatUnit('clove', 3)).toBe('cloves');
    expect(formatUnit('clove', 1)).toBe('clove');
    expect(formatDuration(25)).toBe('25 min');
    expect(formatDuration(90)).toBe('1 hr 30 min');
  });
});
