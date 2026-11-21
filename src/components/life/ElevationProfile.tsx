'use client';

import { useState } from 'react';
import { kmToMiles, metresToFeet } from '@/lib/geo';
import { profilePaths } from '@/lib/profile';
import { useUnits } from './units';

/** Full elevation profile with axes and a scrubber that reads out distance and elevation. */
export function ElevationProfile({ elevations, distanceKm }: { elevations: number[]; distanceKm: number | null }) {
  const { units } = useUnits();
  const [hover, setHover] = useState<number | null>(null);
  if (elevations.length < 2) return null;
  const W = 960;
  const H = 260;
  const left = 56;
  const bottom = 28;
  const innerW = W - left;
  const innerH = H - bottom;
  const p = profilePaths(elevations, innerW, innerH, { top: 16, bottom: 4 });
  const toEle = (m: number) => (units === 'imperial' ? metresToFeet(m) : m);
  const toDist = (km: number) => (units === 'imperial' ? kmToMiles(km) : km);
  const eleUnit = units === 'imperial' ? 'ft' : 'm';
  const distUnit = units === 'imperial' ? 'mi' : 'km';
  const ticks = [p.min, (p.min + p.max) / 2, p.max];
  const yOf = (v: number) => 16 + (1 - (v - p.min) / (p.max - p.min || 1)) * (innerH - 20);
  const total = distanceKm ?? 0;
  const idx = hover ?? null;
  const hx = idx !== null ? left + (idx / (elevations.length - 1)) * innerW : 0;

  return (
    <figure>
      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="w-full touch-none text-gold"
        role="img"
        aria-label={`Elevation profile from ${Math.round(toEle(elevations[0]))} ${eleUnit} to a high point of ${Math.round(toEle(p.max))} ${eleUnit}.`}
        onPointerMove={(e) => {
          const rect = (e.currentTarget as SVGSVGElement).getBoundingClientRect();
          const x = ((e.clientX - rect.left) / rect.width) * W - left;
          const i = Math.round((x / innerW) * (elevations.length - 1));
          setHover(i >= 0 && i < elevations.length ? i : null);
        }}
        onPointerLeave={() => setHover(null)}
      >
        {ticks.map((t) => (
          <g key={t}>
            <line x1={left} x2={W} y1={yOf(t)} y2={yOf(t)} stroke="var(--line)" />
            <text x={left - 8} y={yOf(t) + 4} textAnchor="end" fontSize="11" fill="var(--fg-muted)" fontFamily="var(--font-mono)">
              {Math.round(toEle(t)).toLocaleString('en-US')}
            </text>
          </g>
        ))}
        <g transform={`translate(${left} 0)`}>
          <path d={p.area} fill="currentColor" opacity={0.14} />
          <path d={p.line} fill="none" stroke="currentColor" strokeWidth={1.5} />
        </g>
        {total
          ? [0, 0.25, 0.5, 0.75, 1].map((f) => (
              <text key={f} x={left + f * innerW} y={H - 6} textAnchor={f === 0 ? 'start' : f === 1 ? 'end' : 'middle'} fontSize="11" fill="var(--fg-muted)" fontFamily="var(--font-mono)">
                {toDist(total * f).toFixed(1)} {f === 1 ? distUnit : ''}
              </text>
            ))
          : null}
        {idx !== null ? (
          <g>
            <line x1={hx} x2={hx} y1={8} y2={innerH} stroke="var(--fg)" strokeOpacity={0.5} />
            <circle cx={hx} cy={yOf(elevations[idx])} r={4} fill="var(--fg)" />
            <text x={Math.min(hx + 10, W - 140)} y={22} fontSize="12" fill="var(--fg)" fontFamily="var(--font-mono)">
              {Math.round(toEle(elevations[idx])).toLocaleString('en-US')} {eleUnit}
              {total ? `  ${toDist((total * idx) / (elevations.length - 1)).toFixed(1)} ${distUnit}` : ''}
            </text>
          </g>
        ) : null}
      </svg>
      <figcaption className="meta mt-2">Elevation in {eleUnit === 'ft' ? 'feet' : 'metres'}. Move across the chart to read any point.</figcaption>
    </figure>
  );
}
