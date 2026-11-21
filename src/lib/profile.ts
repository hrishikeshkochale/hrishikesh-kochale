import { area, curveMonotoneX, line } from 'd3-shape';

/** SVG paths for an elevation profile scaled into a box. */
export function profilePaths(elevations: number[], width: number, height: number, padding = { top: 6, bottom: 2 }) {
  if (elevations.length < 2) return { line: '', area: '', min: 0, max: 0 };
  const min = Math.min(...elevations);
  const max = Math.max(...elevations);
  const span = max - min || 1;
  const x = (i: number) => (i / (elevations.length - 1)) * width;
  const y = (v: number) => padding.top + (1 - (v - min) / span) * (height - padding.top - padding.bottom);
  const l = line<number>()
    .x((_, i) => x(i))
    .y((v) => y(v))
    .curve(curveMonotoneX)
    .digits(1);
  const a = area<number>()
    .x((_, i) => x(i))
    .y0(height)
    .y1((v) => y(v))
    .curve(curveMonotoneX)
    .digits(1);
  return { line: l(elevations) ?? '', area: a(elevations) ?? '', min, max };
}

/** Projects a [lat, lng] route into a box with equal-scale axes (local equirectangular). */
export function routePath(route: [number, number][], width: number, height: number, pad = 12): string {
  if (route.length < 2) return '';
  const lat0 = (route.reduce((s, p) => s + p[0], 0) / route.length) * (Math.PI / 180);
  const pts = route.map(([lat, lng]) => [lng * Math.cos(lat0), -lat] as const);
  const xs = pts.map((p) => p[0]);
  const ys = pts.map((p) => p[1]);
  const minX = Math.min(...xs);
  const minY = Math.min(...ys);
  const spanX = Math.max(...xs) - minX || 1e-6;
  const spanY = Math.max(...ys) - minY || 1e-6;
  const scale = Math.min((width - pad * 2) / spanX, (height - pad * 2) / spanY);
  const offX = (width - spanX * scale) / 2;
  const offY = (height - spanY * scale) / 2;
  return pts
    .map((p, i) => `${i ? 'L' : 'M'}${(offX + (p[0] - minX) * scale).toFixed(1)} ${(offY + (p[1] - minY) * scale).toFixed(1)}`)
    .join('');
}
