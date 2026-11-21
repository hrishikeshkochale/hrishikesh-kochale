'use client';

import { motion, useReducedMotion } from 'motion/react';
import { useEffect } from 'react';

// The first page a visitor lands on renders immediately (good for LCP);
// only later client-side navigations get the cross-fade.
let hydrated = false;

/** Re-mounts on every navigation: a short, quiet cross-fade between pages. */
export default function Template({ children }: { children: React.ReactNode }) {
  const reduce = useReducedMotion();
  const animate = hydrated && !reduce;

  useEffect(() => {
    hydrated = true;
  }, []);

  if (!animate) return <>{children}</>;
  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}>
      {children}
    </motion.div>
  );
}
