const EARTH_RADIUS_KM = 6371.0088;

export type LatLng = { lat: number; lng: number };

const rad = (deg: number) => (deg * Math.PI) / 180;

/** Great-circle distance in kilometres (haversine). */
export function haversineKm(a: LatLng, b: LatLng): number {
  const dLat = rad(b.lat - a.lat);
  const dLng = rad(b.lng - a.lng);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * EARTH_RADIUS_KM * Math.asin(Math.min(1, Math.sqrt(h)));
}

export function formatCoordinate(value: number, axis: 'lat' | 'lng', digits = 2): string {
  const hemisphere = axis === 'lat' ? (value >= 0 ? 'N' : 'S') : value >= 0 ? 'E' : 'W';
  return `${Math.abs(value).toFixed(digits)}°${hemisphere}`;
}

export function formatLatLng(point: LatLng, digits = 2): string {
  return `${formatCoordinate(point.lat, 'lat', digits)} ${formatCoordinate(point.lng, 'lng', digits)}`;
}

export const KM_PER_MILE = 1.609344;
export const M_PER_FOOT = 0.3048;

export function kmToMiles(km: number): number {
  return km / KM_PER_MILE;
}

export function metresToFeet(m: number): number {
  return m / M_PER_FOOT;
}
