'use client';

import Link from 'next/link';
import { useReducedMotion } from 'motion/react';
import { useEffect, useMemo, useRef, useState } from 'react';
import type { Connection, Interest } from '@/lib/identity';

type Node3 = Interest & { x: number; y: number; z: number };

const SIZE = 640;
const RADIUS = 200;
const FOCAL = 900;

/** Points spread evenly on a sphere (Fibonacci lattice). */
function sphere(items: Interest[]): Node3[] {
  const n = items.length;
  const golden = Math.PI * (3 - Math.sqrt(5));
  return items.map((item, i) => {
    const y = 1 - (i / (n - 1)) * 2;
    const r = Math.sqrt(1 - y * y);
    const theta = golden * i;
    return { ...item, x: Math.cos(theta) * r * RADIUS, y: y * RADIUS, z: Math.sin(theta) * r * RADIUS };
  });
}

function rotate(p: Node3, ax: number, ay: number) {
  const cosY = Math.cos(ay);
  const sinY = Math.sin(ay);
  const x1 = p.x * cosY + p.z * sinY;
  const z1 = -p.x * sinY + p.z * cosY;
  const cosX = Math.cos(ax);
  const sinX = Math.sin(ax);
  const y2 = p.y * cosX - z1 * sinX;
  const z2 = p.y * sinX + z1 * cosX;
  const scale = FOCAL / (FOCAL - z2);
  return { sx: SIZE / 2 + x1 * scale, sy: SIZE / 2 + y2 * scale, z: z2, scale };
}

/**
 * The interest constellation: professional and personal interests on one sphere,
 * with lines where the two worlds feed each other. Drag to turn it; choose an
 * interest from the list to see its connections.
 */
export function Constellation({ interests, connections }: { interests: Interest[]; connections: Connection[] }) {
  const reduce = useReducedMotion();
  const nodes = useMemo(() => {
    // Interleave the worlds so they mix on the sphere.
    const pro = interests.filter((i) => i.world === 'professional');
    const per = interests.filter((i) => i.world === 'personal');
    const mixed: Interest[] = [];
    for (let i = 0; i < Math.max(pro.length, per.length); i++) {
      if (pro[i]) mixed.push(pro[i]);
      if (per[i]) mixed.push(per[i]);
    }
    return sphere(mixed);
  }, [interests]);

  const [angles, setAngles] = useState({ ax: -0.25, ay: 0.4 });
  const [selected, setSelected] = useState<string | null>('sports');
  const drag = useRef<{ x: number; y: number; ax: number; ay: number } | null>(null);
  const visible = useRef(false);
  const svgRef = useRef<SVGSVGElement>(null);

  useEffect(() => {
    if (reduce) return;
    // Turns slowly, and only while on screen, so it costs nothing elsewhere on the page.
    let frame = 0;
    let last = 0;
    const tick = (now: number) => {
      const dt = last ? Math.min(64, now - last) : 16;
      last = now;
      if (!drag.current) setAngles((a) => ({ ax: a.ax, ay: a.ay + dt * 0.00009 }));
      frame = visible.current ? requestAnimationFrame(tick) : 0;
    };
    const el = svgRef.current;
    const io = new IntersectionObserver(([entry]) => {
      visible.current = entry.isIntersecting;
      if (entry.isIntersecting && !frame) {
        last = 0;
        frame = requestAnimationFrame(tick);
      }
    });
    if (el) io.observe(el);
    return () => {
      io.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [reduce]);

  const projected = nodes.map((n) => ({ node: n, ...rotate(n, angles.ax, angles.ay) }));
  const byId = new Map(projected.map((p) => [p.node.id, p]));
  const related = new Set(
    selected ? connections.filter((c) => c.a === selected || c.b === selected).flatMap((c) => [c.a, c.b]) : [],
  );
  const selectedNotes = selected ? connections.filter((c) => c.a === selected || c.b === selected) : [];
  const labelOf = (id: string) => interests.find((i) => i.id === id)?.label ?? id;

  return (
    <section aria-labelledby="constellation-title" className="section border-t border-line">
      <div className="wrap grid-12 gap-y-12">
        <div className="col-span-12 lg:col-span-5">
          <h2 id="constellation-title" className="h2">
            Everything <span className="person">connects.</span>
          </h2>
          <p className="body-copy mt-6 text-muted">
            The interests are not separate hobbies and skills. Choose one to see where it meets the other world.
          </p>

          <div className="mt-10 grid grid-cols-2 gap-x-6">
            {(['professional', 'personal'] as const).map((world) => (
              <div key={world}>
                <p className={`label mb-3 ${world === 'personal' ? 'person font-serif text-[0.9375rem]' : ''}`}>
                  {world === 'professional' ? 'Professional' : 'Personal'}
                </p>
                <ul className="space-y-1">
                  {interests
                    .filter((i) => i.world === world)
                    .map((i) => (
                      <li key={i.id}>
                        <button
                          type="button"
                          aria-pressed={selected === i.id}
                          onClick={() => setSelected(selected === i.id ? null : i.id)}
                          className={`text-left text-[0.9375rem] leading-snug transition-colors ${
                            selected === i.id
                              ? world === 'professional'
                                ? 'text-blue'
                                : 'text-gold'
                              : related.has(i.id)
                                ? 'text-fg'
                                : 'text-muted hover:text-fg'
                          }`}
                        >
                          {i.label}
                        </button>
                      </li>
                    ))}
                </ul>
              </div>
            ))}
          </div>

          <div className="mt-10 min-h-[9rem] border-t border-line pt-5" aria-live="polite">
            {selected && selectedNotes.length ? (
              <ul className="space-y-4">
                {selectedNotes.map((c) => {
                  const other = c.a === selected ? c.b : c.a;
                  return (
                    <li key={`${c.a}-${c.b}`}>
                      <p className="h4">
                        {labelOf(selected)} and {labelOf(other)}
                      </p>
                      <p className="mt-1 text-[0.9375rem] text-muted">
                        {c.note}{' '}
                        {c.href ? (
                          <Link href={c.href} className="link text-fg">
                            See it
                          </Link>
                        ) : null}
                      </p>
                    </li>
                  );
                })}
              </ul>
            ) : (
              <p className="meta text-[0.9375rem]">{selected ? 'This one stands on its own, for now.' : 'Choose an interest to see its connections.'}</p>
            )}
          </div>
        </div>

        <div className="col-span-12 lg:col-span-7">
          <svg
            ref={svgRef}
            viewBox={`-70 0 ${SIZE + 140} ${SIZE}`}
            className="mx-auto aspect-square w-full max-w-[40rem] cursor-grab touch-none active:cursor-grabbing"
            aria-hidden="true"
            onPointerDown={(e) => {
              (e.target as Element).setPointerCapture?.(e.pointerId);
              drag.current = { x: e.clientX, y: e.clientY, ...angles };
            }}
            onPointerMove={(e) => {
              if (!drag.current) return;
              const d = drag.current;
              setAngles({ ay: d.ay + (e.clientX - d.x) * 0.006, ax: Math.max(-1.2, Math.min(1.2, d.ax - (e.clientY - d.y) * 0.006)) });
            }}
            onPointerUp={() => (drag.current = null)}
            onPointerCancel={() => (drag.current = null)}
          >
            <circle cx={SIZE / 2} cy={SIZE / 2} r={RADIUS + 18} fill="none" stroke="var(--line)" />
            <line x1={SIZE / 2} y1={10} x2={SIZE / 2} y2={SIZE - 10} stroke="var(--gold)" strokeOpacity="0.35" />
            {connections.map((c) => {
              const a = byId.get(c.a);
              const b = byId.get(c.b);
              if (!a || !b) return null;
              const active = selected && (c.a === selected || c.b === selected);
              const depth = ((a.z + b.z) / 2 + RADIUS) / (2 * RADIUS);
              return (
                <line
                  key={`${c.a}-${c.b}`}
                  x1={a.sx}
                  y1={a.sy}
                  x2={b.sx}
                  y2={b.sy}
                  stroke={active ? 'var(--fg)' : 'var(--fg-muted)'}
                  strokeOpacity={active ? 0.85 : 0.12 + depth * 0.25}
                  strokeWidth={active ? 1.2 : 0.8}
                />
              );
            })}
            {[...projected]
              .sort((a, b) => a.z - b.z)
              .map((p) => {
                const depth = (p.z + RADIUS) / (2 * RADIUS);
                const isSel = p.node.id === selected;
                const isRel = related.has(p.node.id);
                const color = p.node.world === 'professional' ? 'var(--blue)' : 'var(--gold)';
                const dim = selected && !isSel && !isRel;
                return (
                  <g
                    key={p.node.id}
                    transform={`translate(${p.sx.toFixed(1)} ${p.sy.toFixed(1)})`}
                    opacity={dim ? 0.25 + depth * 0.2 : 0.35 + depth * 0.65}
                    onClick={() => setSelected(p.node.id)}
                    className="cursor-pointer"
                  >
                    <circle r={(isSel ? 6.5 : 4) * p.scale} fill={p.node.world === 'professional' ? color : 'none'} stroke={color} strokeWidth={1.4} />
                    <text
                      x={10 * p.scale}
                      y={4}
                      fontSize={13 * p.scale}
                      fill="var(--fg)"
                      fontFamily={p.node.world === 'personal' ? 'var(--font-serif)' : 'var(--font-sans)'}
                      fontStyle={p.node.world === 'personal' ? 'italic' : 'normal'}
                    >
                      {p.node.label}
                    </text>
                  </g>
                );
              })}
          </svg>
          <p className="meta mt-3 text-center">Drag to turn the constellation. Filled points are professional, open points are personal.</p>
        </div>
      </div>
    </section>
  );
}
