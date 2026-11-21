'use client';

import { motion, useScroll, useSpring } from 'motion/react';

/** A hairline at the top of the window that fills as the reader moves through the page. */
export function ReadingProgress() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 200, damping: 40, restDelta: 0.001 });
  return (
    <motion.div
      aria-hidden="true"
      className="no-print fixed inset-x-0 top-0 z-[55] h-[2px] origin-left bg-gold"
      style={{ scaleX }}
    />
  );
}
