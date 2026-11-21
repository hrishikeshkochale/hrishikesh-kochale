import { contourPaths, seedFrom } from '@/lib/art/contours';

const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v));
const num = (sp: URLSearchParams, key: string, fallback: number) => {
  const v = Number(sp.get(key));
  return Number.isFinite(v) && sp.has(key) ? v : fallback;
};

/**
 * Procedural contour artwork as a cacheable SVG. Pages use it as a CSS mask, so
 * the lines take the theme colour without adding weight to the HTML.
 */
export async function GET(request: Request) {
  const sp = new URL(request.url).searchParams;
  const width = clamp(Math.round(num(sp, 'w', 600)), 100, 1200);
  const height = clamp(Math.round(num(sp, 'h', 400)), 100, 1200);
  const levels = clamp(Math.round(num(sp, 'l', 14)), 2, 30);
  const seedParam = (sp.get('s') ?? '1').slice(0, 80);
  const seed = /^\d+$/.test(seedParam) ? Number(seedParam) : seedFrom(seedParam);
  const strength = clamp(num(sp, 'ps', 0), 0, 1);
  const peak = strength ? { x: clamp(num(sp, 'px', 0.5), 0, 1), y: clamp(num(sp, 'py', 0.5), 0, 1), strength } : undefined;
  const stroke = clamp(num(sp, 'sw', 1), 0.2, 4);

  const paths = contourPaths({ seed, levels, width, height, peak, cols: Math.round(width / 10), rows: Math.round(height / 10) });
  const body = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" preserveAspectRatio="xMidYMid slice"><g fill="none" stroke="#000" stroke-linejoin="round">${paths
    .map((d, i) => {
      const index = (i + 1) % 5 === 0;
      return `<path d="${d}" stroke-width="${(index ? stroke * 1.8 : stroke).toFixed(2)}" stroke-opacity="${index ? 0.95 : 0.6}"/>`;
    })
    .join('')}</g></svg>`;

  return new Response(body, {
    headers: {
      'Content-Type': 'image/svg+xml',
      'Cache-Control': 'public, max-age=31536000, immutable',
      'X-Content-Type-Options': 'nosniff',
    },
  });
}
