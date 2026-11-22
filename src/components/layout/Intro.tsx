'use client';

import { AnimatePresence, motion } from 'motion/react';
import { useCallback, useEffect, useState } from 'react';
import { on, safeStorage } from './events';

type Stop = { label: string; coordinate: string };

const EASE = [0.22, 1, 0.36, 1] as const;

/**
 * First-visit introduction: the journey so far as the degrees earned, then the
 * name, then the meridian opens onto the site. Skippable, never shown with
 * reduced motion, and remembered after the first view.
 */
export function Intro({ name, stops }: { name: string; stops: Stop[] }) {
  const [playing, setPlaying] = useState(false);
  const [run, setRun] = useState(0);

  const finish = useCallback(() => {
    safeStorage()?.setItem('hk-intro-seen', '1');
    setPlaying(false);
    document.documentElement.removeAttribute('data-intro');
  }, []);

  const start = useCallback(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    document.documentElement.setAttribute('data-intro', '1');
    setRun((r) => r + 1);
    setPlaying(true);
  }, []);

  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      const params = new URLSearchParams(window.location.search);
      if (params.get('intro') === '1') {
        window.history.replaceState(null, '', window.location.pathname);
        start();
      } else if (document.documentElement.getAttribute('data-intro') === '1') {
        setPlaying(true);
      }
    });
    const off = on('hk:intro', start);
    return () => {
      cancelAnimationFrame(frame);
      off();
    };
  }, [start]);

  useEffect(() => {
    if (!playing) return;
    // Lift the static curtain as the halves start to part, then unmount.
    const lift = window.setTimeout(() => document.documentElement.removeAttribute('data-intro'), 3100);
    const timer = window.setTimeout(finish, 4200);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ') finish();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.clearTimeout(lift);
      window.clearTimeout(timer);
      window.removeEventListener('keydown', onKey);
    };
  }, [playing, finish, run]);

  return (
    <AnimatePresence>
      {playing ? (
        <motion.div
          key={run}
          className="fixed inset-0 z-[90] grid place-items-center overflow-hidden"
          aria-label="Introduction"
          role="dialog"
          aria-modal="true"
          exit={{ opacity: 0 }}
          transition={{ duration: 0.5, ease: EASE }}
        >
          {/* Two halves that part along the meridian. */}
          <motion.div
            className="absolute inset-y-0 left-0 w-1/2 bg-[#0A1324]"
            initial={{ x: 0 }}
            animate={{ x: '-100%' }}
            transition={{ delay: 3.15, duration: 0.9, ease: EASE }}
          />
          <motion.div
            className="absolute inset-y-0 right-0 w-1/2 bg-[#0A1324]"
            initial={{ x: 0 }}
            animate={{ x: '100%' }}
            transition={{ delay: 3.15, duration: 0.9, ease: EASE }}
          />
          <motion.div
            className="absolute inset-y-0 left-1/2 w-px bg-[#5AAEFF]"
            initial={{ scaleY: 0, opacity: 1 }}
            animate={{ scaleY: 1, opacity: [1, 1, 0] }}
            transition={{ scaleY: { delay: 2.45, duration: 0.7, ease: EASE }, opacity: { delay: 2.45, duration: 1.6, times: [0, 0.6, 1] } }}
            style={{ originY: 0 }}
          />

          <motion.div
            className="relative z-10 px-6 text-center text-[#EAF0F8]"
            initial={{ opacity: 1 }}
            animate={{ opacity: 0 }}
            transition={{ delay: 2.9, duration: 0.35 }}
          >
            <ol className="mx-auto flex max-w-[52rem] flex-wrap items-start justify-center gap-x-10 gap-y-6" aria-label="Degrees along the way">
              {stops.map((stop, i) => (
                <motion.li
                  key={stop.label}
                  className="text-left"
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.25 + i * 0.38, duration: 0.6, ease: EASE }}
                >
                  <span className="mono block text-[0.8125rem] text-[#5AAEFF]">{stop.coordinate}</span>
                  <span className="mt-1 block text-[1.0625rem] font-medium text-[#EAF0F8]">{stop.label}</span>
                </motion.li>
              ))}
            </ol>
            <motion.p
              className="mt-14 text-[clamp(2.5rem,7vw,5.5rem)] font-bold leading-none tracking-[-0.045em] [font-stretch:116%]"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 1.35, duration: 1.1, ease: EASE }}
            >
              {name}
            </motion.p>
          </motion.div>

          <button
            type="button"
            onClick={finish}
            className="absolute bottom-6 right-6 z-20 border border-[rgb(234_240_248/0.24)] px-4 py-2 text-[0.8125rem] text-[#EAF0F8] hover:border-[#5AAEFF] hover:text-[#5AAEFF]"
          >
            Skip intro
          </button>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
