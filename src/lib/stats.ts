import { haversineKm } from './geo';
import { yearOf } from './dates';

/** A derived number and whether any sample entries contributed to it. */
export type Derived<T = number> = { value: T; includesSamples: boolean; basis: number };

type Sampled = { sample?: boolean };

function derive<T>(value: T, items: Sampled[]): Derived<T> {
  return { value, includesSamples: items.some((i) => i.sample), basis: items.length };
}

/* Travel ------------------------------------------------------------------ */

export type DestinationLike = Sampled & {
  place: string;
  country: string;
  kind: string;
  latitude: number | null;
  longitude: number | null;
  from?: string | null;
};

export function travelStats(destinations: DestinationLike[]) {
  const visited = destinations.filter((d) => d.kind !== 'wishlist');
  const countries = new Set(visited.map((d) => d.country.trim()).filter(Boolean));
  const homes = visited.filter((d) => d.kind === 'home');
  const journeys = visited.filter((d) => d.kind === 'journey');
  const wishlist = destinations.filter((d) => d.kind === 'wishlist');
  const currentHome = homes.find((h) => !h.from) ?? homes[homes.length - 1] ?? null;

  let furthest: { place: string; km: number } | null = null;
  if (currentHome?.latitude != null && currentHome.longitude != null) {
    for (const d of journeys) {
      if (d.latitude == null || d.longitude == null) continue;
      const km = haversineKm(
        { lat: currentHome.latitude, lng: currentHome.longitude },
        { lat: d.latitude, lng: d.longitude },
      );
      if (!furthest || km > furthest.km) furthest = { place: d.place, km };
    }
  }

  const contributingFurthest = furthest ? journeys.filter((j) => j.place === furthest!.place) : [];

  return {
    countries: derive(countries.size, visited),
    places: derive(visited.length, visited),
    homes: derive(homes.length, homes),
    journeys: derive(journeys.length, journeys),
    wishlist: derive(wishlist.length, wishlist),
    furthest: derive(furthest, contributingFurthest),
    countryNames: [...countries],
  };
}

/* Hiking ------------------------------------------------------------------ */

export type TrailLike = Sampled & {
  goal: boolean;
  distance: number | null;
  gain: number | null;
  maxEle: number | null;
  date?: string | null;
};

export function hikingStats(trails: TrailLike[]) {
  const done = trails.filter((t) => !t.goal);
  const goals = trails.filter((t) => t.goal);
  const distance = done.reduce((sum, t) => sum + (t.distance ?? 0), 0);
  const gain = done.reduce((sum, t) => sum + (t.gain ?? 0), 0);
  const highest = done.reduce<number | null>((m, t) => (t.maxEle != null && (m == null || t.maxEle > m) ? t.maxEle : m), null);
  return {
    completed: derive(done.length, done),
    distanceKm: derive(distance, done),
    gainM: derive(gain, done),
    highestM: derive(highest, done),
    goals: derive(goals.length, goals),
  };
}

/* Predictions -------------------------------------------------------------- */

export type PredictionLike = Sampled & { confidence: number | null; outcome: string };

export function predictionStats(predictions: PredictionLike[]) {
  const resolved = predictions.filter((p) => p.outcome === 'correct' || p.outcome === 'incorrect');
  const correct = resolved.filter((p) => p.outcome === 'correct').length;
  const brier = resolved.length
    ? resolved.reduce((sum, p) => {
        const prob = Math.min(0.99, Math.max(0.5, (p.confidence ?? 50) / 100));
        const outcome = p.outcome === 'correct' ? 1 : 0;
        return sum + (prob - outcome) ** 2;
      }, 0) / resolved.length
    : null;

  const buckets = [
    { label: '50 to 59', min: 50, max: 59 },
    { label: '60 to 69', min: 60, max: 69 },
    { label: '70 to 79', min: 70, max: 79 },
    { label: '80 to 89', min: 80, max: 89 },
    { label: '90 to 99', min: 90, max: 99 },
  ].map((b) => {
    const inBucket = resolved.filter((p) => (p.confidence ?? 50) >= b.min && (p.confidence ?? 50) <= b.max);
    const hits = inBucket.filter((p) => p.outcome === 'correct').length;
    return {
      ...b,
      count: inBucket.length,
      hitRate: inBucket.length ? hits / inBucket.length : null,
      expected: (b.min + b.max + 1) / 200,
    };
  });

  return {
    total: derive(predictions.length, predictions),
    resolved: derive(resolved.length, resolved),
    accuracy: derive(resolved.length ? correct / resolved.length : null, resolved),
    brier: derive(brier, resolved),
    buckets,
  };
}

/* Generic ------------------------------------------------------------------ */

export function countDerived(items: Sampled[]): Derived {
  return derive(items.length, items);
}

/** Groups dated items by year, returning sorted [year, count] pairs. */
export function byYear<T>(items: T[], dateOf: (item: T) => string | null | undefined): [number, number][] {
  const counts = new Map<number, number>();
  for (const item of items) {
    const y = yearOf(dateOf(item));
    if (y) counts.set(y, (counts.get(y) ?? 0) + 1);
  }
  return [...counts.entries()].sort((a, b) => a[0] - b[0]);
}
