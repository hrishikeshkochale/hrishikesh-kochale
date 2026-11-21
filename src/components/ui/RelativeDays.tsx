'use client';

import { useEffect, useState } from 'react';

/** "Today." or "12 days ago." computed in the visitor's browser, so static pages never go stale. */
export function RelativeDays({ iso }: { iso: string }) {
  const [label, setLabel] = useState('');
  useEffect(() => {
    const days = Math.max(0, Math.floor((Date.now() - new Date(`${iso}T00:00:00`).getTime()) / 86_400_000));
    // Computed on the client because the page itself is static.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setLabel(days === 0 ? 'Today.' : `${days} ${days === 1 ? 'day' : 'days'} ago.`);
  }, [iso]);
  return <>{label}</>;
}
