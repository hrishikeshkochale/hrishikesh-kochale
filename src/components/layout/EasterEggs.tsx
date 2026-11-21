'use client';

import { AnimatePresence, motion } from 'motion/react';
import { useEffect, useState } from 'react';
import { Contours } from '@/components/ui/Contours';
import { toast } from './events';

const KONAMI = ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'b', 'a'];

/**
 * Hidden details: the Konami code sends a trail of contour lines across the page,
 * and developers get a note in the console.
 */
export function EasterEggs() {
  const [active, setActive] = useState(false);

  useEffect(() => {
    console.log(
      '%cHrishikesh Kochale%c\nYou opened the console, so you probably like to see how things work. So does he.\nThe source is built with Next.js, Keystatic and a little d3. Say hello at /contact.',
      'font: 300 28px Georgia, serif; color: #C6A87C;',
      'font: 13px ui-monospace, monospace; color: #8A9099;',
    );
    let position = 0;
    const onKey = (e: KeyboardEvent) => {
      const key = e.key.length === 1 ? e.key.toLowerCase() : e.key;
      position = key === KONAMI[position] ? position + 1 : key === KONAMI[0] ? 1 : 0;
      if (position === KONAMI.length) {
        position = 0;
        setActive(true);
        toast('You found the trailhead.');
        window.setTimeout(() => setActive(false), 4200);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  return (
    <AnimatePresence>
      {active ? (
        <motion.div
          key="trail"
          className="pointer-events-none fixed inset-0 z-[65] text-gold"
          aria-hidden="true"
          initial={{ opacity: 0, clipPath: 'inset(0 100% 0 0)' }}
          animate={{ opacity: 0.6, clipPath: 'inset(0 0% 0 0)' }}
          exit={{ opacity: 0 }}
          transition={{ duration: 2.2, ease: [0.22, 1, 0.36, 1] }}
        >
          <Contours seed={4417} levels={9} width={1200} height={800} className="h-full w-full" />
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
