'use client';

import Link from 'next/link';
import { motion, useMotionTemplate, useMotionValue, useReducedMotion, useSpring, useTransform } from 'motion/react';
import { useRef, useState, type ReactNode } from 'react';

type Stat = { value: string; label: string };
type World = { title: string; items: string[]; stats: Stat[]; href: string; cta: string };

/**
 * The signature moment: two exposures of one person, divided by the meridian.
 * Moving toward a side brings that world forward (arrow keys move the meridian too);
 * each side links into its world.
 */
export function TwoWorlds({ professional, person, contours }: { professional: World; person: World; contours: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const raw = useMotionValue(0.5);
  const split = useSpring(raw, { stiffness: 140, damping: 24, mass: 0.6 });
  const [value, setValue] = useState(50);

  const leftEdge = useTransform(split, (v) => `${v * 100}%`);
  const clip = useMotionTemplate`inset(0 0 0 ${leftEdge})`;
  const proOpacity = useTransform(split, [0.25, 0.42], [0.15, 1]);
  const personOpacity = useTransform(split, [0.58, 0.75], [1, 0.15]);

  const setSplit = (v: number) => {
    const clamped = Math.min(0.82, Math.max(0.18, v));
    raw.set(clamped);
    setValue(Math.round(clamped * 100));
  };

  const content = (world: World, kind: 'professional' | 'person') => (
    <div className={`flex h-full flex-col justify-between ${kind === 'person' ? 'items-start' : ''}`}>
      <div>
        <h3 className={`h1 ${kind === 'person' ? 'person text-gold' : 'text-blue'}`}>{world.title}</h3>
        <ul className={`mt-8 space-y-1.5 text-[1.0625rem] ${kind === 'person' ? 'person font-serif text-[1.25rem]' : ''}`}>
          {world.items.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </div>
      <div>
        <dl className="mt-10 flex flex-wrap gap-x-8 gap-y-4">
          {world.stats.map((s) => (
            <div key={s.label}>
              <dt className="text-[0.8125rem] text-fg/80">{s.label}</dt>
              <dd className="mono mt-1 text-[1.5rem]">{s.value}</dd>
            </div>
          ))}
        </dl>
        <Link href={world.href} className="btn mt-8" data-world={kind}>
          {world.cta}
        </Link>
      </div>
    </div>
  );

  return (
    <section aria-labelledby="worlds-title" className="border-t border-line">
      <div className="wrap pb-10 pt-[clamp(4.5rem,10vw,8rem)]">
        <div className="grid-12 gap-y-4">
          <h2 id="worlds-title" className="h2 col-span-12 md:col-span-7">
            Two worlds, <span className="person">one person.</span>
          </h2>
          <p className="meta col-span-12 self-end text-[0.9375rem] md:col-span-5 md:text-right">
            Move toward either side to bring that world forward, then step in.
          </p>
        </div>
      </div>

      {/* Mobile and reduced motion: two stacked panels. */}
      <div className={reduce ? 'block' : 'md:hidden'}>
        <div data-world="professional" className="measure-grid border-y border-line px-[var(--margin)] py-14">
          {content(professional, 'professional')}
        </div>
        <div data-world="person" className="relative overflow-hidden border-b border-line px-[var(--margin)] py-14">
          <div className="pointer-events-none absolute inset-0 text-gold opacity-40">{contours}</div>
          <div className="relative">{content(person, 'person')}</div>
        </div>
      </div>

      {reduce ? null : (
        <div
          ref={ref}
          className="relative hidden h-[clamp(36rem,86vh,52rem)] select-none overflow-hidden border-y border-line md:block"
          onPointerMove={(e) => {
            if (e.pointerType !== 'mouse') return;
            const rect = ref.current!.getBoundingClientRect();
            // The world under the pointer comes forward; the meridian yields to it.
            setSplit(1 - (e.clientX - rect.left) / rect.width);
          }}
          onPointerLeave={() => setSplit(0.5)}
        >
          <div data-world="professional" className="measure-grid absolute inset-0 bg-bg">
            <motion.div className="absolute inset-y-0 left-0 w-1/2 px-[var(--margin)] py-14" style={{ opacity: proOpacity }}>
              {content(professional, 'professional')}
            </motion.div>
          </div>

          <motion.div data-world="person" className="absolute inset-0 bg-raised" style={{ clipPath: clip }}>
            <div className="pointer-events-none absolute inset-0 text-gold opacity-40">{contours}</div>
            <motion.div className="absolute inset-y-0 right-0 w-1/2 px-[var(--margin)] py-14" style={{ opacity: personOpacity }}>
              {content(person, 'person')}
            </motion.div>
          </motion.div>

          <motion.div className="absolute inset-y-0 z-10 w-px -translate-x-1/2 bg-gold" style={{ left: leftEdge }} aria-hidden="true" />
          <motion.div
            role="slider"
            tabIndex={0}
            aria-label="Meridian between the professional and the personal world"
            aria-valuemin={18}
            aria-valuemax={82}
            aria-valuenow={value}
            aria-valuetext={value < 45 ? 'Leaning toward the person' : value > 55 ? 'Leaning toward the professional' : 'Balanced'}
            onKeyDown={(e) => {
              if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') {
                e.preventDefault();
                setSplit(raw.get() - 0.05);
              } else if (e.key === 'ArrowRight' || e.key === 'ArrowUp') {
                e.preventDefault();
                setSplit(raw.get() + 0.05);
              } else if (e.key === 'Home') setSplit(0.18);
              else if (e.key === 'End') setSplit(0.82);
            }}
            className="absolute top-1/2 z-20 grid h-11 w-11 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border border-gold bg-bg text-gold"
            style={{ left: leftEdge }}
          >
            <svg width="18" height="10" viewBox="0 0 18 10" aria-hidden="true">
              <path d="M5 1 1 5l4 4M13 1l4 4-4 4" fill="none" stroke="currentColor" strokeWidth="1.25" />
            </svg>
          </motion.div>
        </div>
      )}
    </section>
  );
}
