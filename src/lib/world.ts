import 'server-only';
import { geoEqualEarth, geoGraticule10, geoPath } from 'd3-geo';
import { feature } from 'topojson-client';
import type { Feature, FeatureCollection, Geometry } from 'geojson';
import type { GeometryCollection, Topology } from 'topojson-specification';
import world from 'world-atlas/countries-110m.json';

export const MAP_WIDTH = 960;
export const MAP_HEIGHT = 470;

type CountryProps = { name: string };

const topology = world as unknown as Topology<{ countries: GeometryCollection<CountryProps> }>;
const countries = feature(topology, topology.objects.countries) as FeatureCollection<Geometry, CountryProps>;
const land = countries.features.filter((f) => f.properties.name !== 'Antarctica');

const projection = geoEqualEarth().fitExtent(
  [
    [4, 4],
    [MAP_WIDTH - 4, MAP_HEIGHT - 4],
  ],
  { type: 'FeatureCollection', features: land } as FeatureCollection,
);
const path = geoPath(projection).digits(1);

/** Lower-case country names with a few common aliases mapped to Natural Earth names. */
const ALIASES: Record<string, string> = {
  usa: 'united states of america',
  'united states': 'united states of america',
  us: 'united states of america',
  uk: 'united kingdom',
  'great britain': 'united kingdom',
  england: 'united kingdom',
  scotland: 'united kingdom',
  uae: 'united arab emirates',
  'czech republic': 'czechia',
};

export function normaliseCountry(name: string): string {
  const n = name.trim().toLowerCase();
  return ALIASES[n] ?? n;
}

/** Only the visited countries are drawn inline; the rest of the map is a cached image. */
export function visitedCountries(highlight: string[]) {
  const visited = new Set(highlight.map(normaliseCountry));
  return land
    .filter((f) => visited.has(f.properties.name.toLowerCase()))
    .map((f: Feature<Geometry, CountryProps>) => ({ name: f.properties.name, d: path(f) ?? '' }));
}

/** Land shapes as a single-colour SVG, used as a CSS mask so it takes the theme colour. */
export function landSvg(): string {
  const d = land.map((f) => path(f) ?? '').join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${MAP_WIDTH} ${MAP_HEIGHT}"><path d="${d}" fill="#000"/></svg>`;
}

/** Borders, graticule and the outline of the globe, also used as a mask. */
export function linesSvg(): string {
  const borders = land.map((f) => path(f) ?? '').join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${MAP_WIDTH} ${MAP_HEIGHT}" fill="none" stroke="#000"><path d="${path(geoGraticule10()) ?? ''}" stroke-width="0.5" stroke-opacity="0.5"/><path d="${path({ type: 'Sphere' }) ?? ''}" stroke-width="1"/><path d="${borders}" stroke-width="0.5"/></svg>`;
}

export function project(lng: number, lat: number): [number, number] | null {
  const p = projection([lng, lat]);
  return p ? [Math.round(p[0] * 10) / 10, Math.round(p[1] * 10) / 10] : null;
}
