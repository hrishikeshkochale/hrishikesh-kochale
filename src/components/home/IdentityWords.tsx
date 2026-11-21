'use client';

import Link from 'next/link';
import { AnimatePresence, motion, useMotionValueEvent, useReducedMotion, useScroll } from 'motion/react';
import { useRef, useState } from 'react';

export type IdentityWord = { word: string; gloss: string; world: 'professional' | 'person' | 'both'; href?: string };

const EASE = [0.22, 1, 0.36, 1] as const;

/** Scroll-driven sequence: one word per screen, ending on "Human." and the central narrative. */
export function IdentityWords({ words, narrative }: { words: IdentityWord[]; narrative?: string | null }) {
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const [index, setIndex] = useState(0);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] });

  useMotionValueEvent(scrollYProgress, 'change', (v) => {
    const next = Math.min(words.length - 1, Math.max(0, Math.floor(v * words.length * 0.999)));
    if (next !== index) setIndex(next);
  });

  if (reduce) {
    return (
      <section aria-label="Who he is" className="section border-t border-line">
        <div className="wrap">
          <ul className="space-y-6">
            {words.map((w) => (
              <li key={w.word} className="grid-12 items-baseline gap-y-2">
                <span className={`h1 col-span-12 md:col-span-6 ${w.world === 'person' ? 'person text-gold' : w.world === 'professional' ? 'text-blue' : ''}`}>{w.word}</span>
                <span className="col-span-12 text-muted md:col-span-6">{w.gloss}</span>
              </li>
            ))}
          </ul>
          {narrative ? <p className="lede mt-16 max-w-[34ch]">{narrative}</p> : null}
        </div>
      </section>
    );
  }

  const current = words[index];
  const isLast = index === words.length - 1;
  const color = current.world === 'person' ? 'text-gold' : current.world === 'professional' ? 'text-blue' : 'text-fg';

  return (
    <section ref={ref} aria-label="Who he is" className="relative border-t border-line" style={{ height: `${words.length * 75 + 25}vh` }}>
      <div className="sticky top-0 flex h-[100svh] items-center overflow-hidden">
        <div className="wrap grid-12 w-full items-center gap-y-10">
          <div className="col-span-12 flex items-center gap-4 md:col-span-2 md:flex-col md:items-start" aria-hidden="true">
            <span className="mono text-[0.8125rem] text-muted">
              {String(index + 1).padStart(2, '0')} / {String(words.length).padStart(2, '0')}
            </span>
            <span className="relative block h-px w-24 bg-line md:h-40 md:w-px">
              <motion.span
                className="absolute left-0 top-0 block h-px bg-fg md:h-full md:w-px"
                style={{ scaleX: scrollYProgress, scaleY: scrollYProgress, originX: 0, originY: 0 }}
              />
            </span>
          </div>

          <div className="col-span-12 md:col-span-10" aria-hidden="true">
            <AnimatePresence mode="wait">
              <motion.div
                key={current.word}
                initial={{ opacity: 0, y: 40, filter: 'blur(6px)' }}
                animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                exit={{ opacity: 0, y: -40, filter: 'blur(6px)' }}
                transition={{ duration: 0.55, ease: EASE }}
              >
                <p className={`display ${current.world === 'person' ? 'person' : ''} ${color}`}>{current.word}</p>
                {isLast && narrative ? (
                  <p className="lede mt-10 max-w-[36ch] text-fg">{narrative}</p>
                ) : (
                  <p className="mt-8 max-w-[40ch] text-[1.125rem] text-muted">
                    {current.href ? (
                      <Link href={current.href} tabIndex={-1} className="link-quiet hover:text-fg">
                        {current.gloss}
                      </Link>
                    ) : (
                      current.gloss
                    )}
                  </p>
                )}
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
      <ul className="sr-only">
        {words.map((w) => (
          <li key={w.word}>
            {w.word} {w.href ? <Link href={w.href}>{w.gloss}</Link> : w.gloss}
          </li>
        ))}
        {narrative ? <li>{narrative}</li> : null}
      </ul>
    </section>
  );
}
