const FRACTIONS: [number, string][] = [
  [1 / 8, '⅛'],
  [1 / 4, '¼'],
  [1 / 3, '⅓'],
  [3 / 8, '⅜'],
  [1 / 2, '½'],
  [5 / 8, '⅝'],
  [2 / 3, '⅔'],
  [3 / 4, '¾'],
  [7 / 8, '⅞'],
];

/** Units where cooks expect fractions rather than decimals. */
const FRACTIONAL_UNITS = new Set(['cup', 'cups', 'tbsp', 'tsp', 'clove', 'cloves', 'sprig', 'sprigs', 'strip', 'dash', 'dashes', '']);

export function scaleAmount(amount: number, baseServings: number, servings: number): number {
  if (!baseServings || baseServings <= 0) return amount;
  return (amount * servings) / baseServings;
}

/** Formats an amount: fractions for kitchen units, sensible rounding for metric. */
export function formatAmount(value: number, unit = ''): string {
  if (!Number.isFinite(value) || value <= 0) return '';
  const u = unit.trim().toLowerCase();
  if (FRACTIONAL_UNITS.has(u)) {
    const whole = Math.floor(value);
    const rest = value - whole;
    if (rest < 0.06) return String(whole || '');
    if (rest > 0.94) return String(whole + 1);
    let best = FRACTIONS[0];
    for (const f of FRACTIONS) if (Math.abs(f[0] - rest) < Math.abs(best[0] - rest)) best = f;
    if (Math.abs(best[0] - rest) < 0.07) return whole ? `${whole}${best[1]}` : best[1];
  }
  if (value >= 100) return String(Math.round(value / 5) * 5);
  if (value >= 10) return String(Math.round(value));
  return String(Math.round(value * 10) / 10);
}

const PLURALS: Record<string, string> = {
  clove: 'cloves',
  sprig: 'sprigs',
  strip: 'strips',
  dash: 'dashes',
  cup: 'cups',
  pinch: 'pinches',
  slice: 'slices',
  can: 'cans',
};

export function formatUnit(unit: string, value: number): string {
  const u = unit.trim();
  if (!u) return '';
  if (value > 1 && PLURALS[u]) return PLURALS[u];
  return u;
}

export function formatDuration(minutes: number | null | undefined): string {
  if (!minutes || minutes <= 0) return '';
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  if (h && m) return `${h} hr ${m} min`;
  if (h) return `${h} hr`;
  return `${m} min`;
}
