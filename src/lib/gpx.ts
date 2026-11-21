import { haversineKm } from './geo';

export type TrackPoint = { lat: number; lng: number; ele: number | null };

export type TrackSummary = {
  distanceKm: number;
  gainM: number;
  lossM: number;
  maxEleM: number | null;
  minEleM: number | null;
  /** Elevation samples (m) evenly spaced along the distance. */
  profile: number[];
  /** Simplified route as [lat, lng] pairs. */
  route: [number, number][];
};

/** Parses track points (trkpt) or route points (rtept) from GPX XML without a DOM. */
export function parseGpx(xml: string): TrackPoint[] {
  const points: TrackPoint[] = [];
  const pointPattern = /<(?:trkpt|rtept)\b([^>]*)>([\s\S]*?)<\/(?:trkpt|rtept)>|<(?:trkpt|rtept)\b([^>]*)\/>/g;
  let match: RegExpExecArray | null;
  while ((match = pointPattern.exec(xml))) {
    const attrs = match[1] ?? match[3] ?? '';
    const inner = match[2] ?? '';
    const lat = Number(/\blat\s*=\s*["']([^"']+)["']/.exec(attrs)?.[1]);
    const lng = Number(/\blon\s*=\s*["']([^"']+)["']/.exec(attrs)?.[1]);
    if (!Number.isFinite(lat) || !Number.isFinite(lng)) continue;
    const eleRaw = /<ele>\s*([-\d.]+)\s*<\/ele>/.exec(inner)?.[1];
    const ele = eleRaw !== undefined && Number.isFinite(Number(eleRaw)) ? Number(eleRaw) : null;
    points.push({ lat, lng, ele });
  }
  return points;
}

/**
 * Elevation gain with a hysteresis threshold, which removes GPS noise.
 * A climb only counts once it exceeds `threshold` metres from the last turning point.
 */
export function elevationChange(elevations: number[], threshold = 3): { gain: number; loss: number } {
  let gain = 0;
  let loss = 0;
  if (elevations.length < 2) return { gain, loss };
  let anchor = elevations[0];
  for (const ele of elevations.slice(1)) {
    const delta = ele - anchor;
    if (delta >= threshold) {
      gain += delta;
      anchor = ele;
    } else if (delta <= -threshold) {
      loss += -delta;
      anchor = ele;
    }
  }
  return { gain, loss };
}

/** Resamples values along cumulative distance to `count` evenly spaced points. */
export function resample(distances: number[], values: number[], count: number): number[] {
  if (values.length === 0) return [];
  if (values.length === 1 || count <= 1) return [values[0]];
  const total = distances[distances.length - 1];
  const out: number[] = [];
  let j = 0;
  for (let i = 0; i < count; i++) {
    const target = (total * i) / (count - 1);
    while (j < distances.length - 2 && distances[j + 1] < target) j++;
    const d0 = distances[j];
    const d1 = distances[j + 1];
    const t = d1 === d0 ? 0 : (target - d0) / (d1 - d0);
    out.push(values[j] + (values[j + 1] - values[j]) * Math.max(0, Math.min(1, t)));
  }
  return out;
}

export function summarizeTrack(points: TrackPoint[], samples = 60): TrackSummary | null {
  if (points.length < 2) return null;
  const distances = [0];
  for (let i = 1; i < points.length; i++) {
    distances.push(distances[i - 1] + haversineKm(points[i - 1], points[i]));
  }
  const withEle = points.map((p) => p.ele).filter((e): e is number => e !== null);
  const hasEle = withEle.length === points.length;
  const { gain, loss } = hasEle ? elevationChange(withEle) : { gain: 0, loss: 0 };
  const step = Math.max(1, Math.floor(points.length / 300));
  const route = points.filter((_, i) => i % step === 0 || i === points.length - 1).map((p) => [p.lat, p.lng] as [number, number]);
  return {
    distanceKm: distances[distances.length - 1],
    gainM: gain,
    lossM: loss,
    maxEleM: hasEle ? Math.max(...withEle) : null,
    minEleM: hasEle ? Math.min(...withEle) : null,
    profile: hasEle ? resample(distances, withEle, samples) : [],
    route,
  };
}

/** Parses a comma separated profile string ("300, 320, 410"). */
export function parseProfile(value: string | null | undefined): number[] {
  if (!value) return [];
  return value
    .split(/[\s,]+/)
    .map((v) => Number(v))
    .filter((v) => Number.isFinite(v));
}
