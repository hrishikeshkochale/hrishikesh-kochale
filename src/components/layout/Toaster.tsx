'use client';

import { AnimatePresence, motion } from 'motion/react';
import { useEffect, useState } from 'react';
import { on } from './events';

export function Toaster() {
  const [message, setMessage] = useState<{ id: number; text: string } | null>(null);

  useEffect(() => on('hk:toast', (detail) => setMessage({ id: Date.now(), text: String(detail) })), []);

  useEffect(() => {
    if (!message) return;
    const t = window.setTimeout(() => setMessage(null), 3200);
    return () => window.clearTimeout(t);
  }, [message]);

  return (
    <div aria-live="polite" role="status" className="pointer-events-none fixed inset-x-0 bottom-6 z-[85] flex justify-center px-4">
      <AnimatePresence>
        {message ? (
          <motion.p
            key={message.id}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 6 }}
            transition={{ duration: 0.28 }}
            className="border border-line bg-fg px-4 py-2.5 text-[0.875rem] text-bg"
          >
            {message.text}
          </motion.p>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
