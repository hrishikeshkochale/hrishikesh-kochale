'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { intents } from '@/lib/identity';
import { safeStorage } from './events';

const TITLES: Record<string, string> = {
  '/': 'Home',
  '/about': 'The story behind the name',
  '/work': 'Ideas into Impact',
  '/work/resume': 'The résumé',
  '/lab': 'The Innovation Lab',
  '/life': 'Outside the Algorithm',
  '/life/travel': 'The World Through My Eyes',
  '/life/hiking': 'Beyond the Horizon',
  '/life-in-data': 'A Life in Data',
  '/journal': 'The Curious Mind',
  '/now': "What I'm Up To Now",
  '/contact': 'Good things begin with a conversation',
  '/contact?topic=collaboration': 'Start a collaboration',
};

/**
 * The personalized journey: once a visitor says what they are here for, every
 * page ends with the next stop on that path.
 */
export function NextStep() {
  const pathname = usePathname();
  const [intentId, setIntentId] = useState<string | null>(null);

  useEffect(() => {
    // Reading from storage after mount keeps server and client markup identical.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setIntentId(safeStorage()?.getItem('hk-intent') ?? null);
  }, [pathname]);

  const intent = intents.find((i) => i.id === intentId);
  if (!intent || pathname === '/') return null;
  const index = intent.path.findIndex((p) => p.split('?')[0] === pathname);
  const next = index >= 0 ? intent.path[index + 1] : intent.path[0];
  if (!next) return null;

  return (
    <aside aria-label="Your next stop" className="no-print border-t border-line">
      <div className="wrap flex flex-wrap items-baseline justify-between gap-4 py-10">
        <p className="meta text-[0.9375rem]">
          You said you are here to {intent.label.charAt(0).toLowerCase() + intent.label.slice(1)}. Next on that path:
        </p>
        <Link href={next} className="link font-serif text-[clamp(1.5rem,3vw,2.25rem)] font-light">
          {TITLES[next] ?? next}
        </Link>
      </div>
    </aside>
  );
}
