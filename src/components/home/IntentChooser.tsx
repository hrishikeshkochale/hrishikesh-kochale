'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { safeStorage } from '@/components/layout/events';
import type { Intent } from '@/lib/identity';

/** "I'm here to..." mood-based exploration. The choice shapes the next step on every page. */
export function IntentChooser({ intents }: { intents: Intent[] }) {
  const router = useRouter();
  const [chosen, setChosen] = useState<string | null>(null);

  useEffect(() => {
    // Reading storage after mount keeps the server render deterministic.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setChosen(safeStorage()?.getItem('hk-intent') ?? null);
  }, []);

  return (
    <section aria-labelledby="intent-title" className="section border-t border-line">
      <div className="wrap grid-12 gap-y-10">
        <div className="col-span-12 lg:col-span-4">
          <h2 id="intent-title" className="h2">
            I&rsquo;m here to&hellip;
          </h2>
          <p className="body-copy mt-6 text-muted">
            Pick what brought you here. The site will suggest the next stop at the end of each page.
          </p>
          {chosen ? (
            <button
              type="button"
              className="link meta mt-6 text-[0.875rem]"
              onClick={() => {
                safeStorage()?.removeItem('hk-intent');
                setChosen(null);
              }}
            >
              Clear my choice
            </button>
          ) : null}
        </div>
        <ul className="col-span-12 border-t border-line lg:col-span-8">
          {intents.map((intent) => (
            <li key={intent.id} className="border-b border-line">
              <button
                type="button"
                aria-pressed={chosen === intent.id}
                onClick={() => {
                  safeStorage()?.setItem('hk-intent', intent.id);
                  setChosen(intent.id);
                  router.push(intent.path[0]);
                }}
                className="group flex w-full items-baseline justify-between gap-6 py-5 text-left"
              >
                <span className="text-[clamp(1.375rem,2.6vw,2.125rem)] font-semibold leading-tight tracking-[-0.03em] [font-stretch:108%] transition-colors group-hover:text-blue group-aria-pressed:text-blue">
                  {intent.label}
                </span>
                <span className="meta shrink-0 transition-opacity group-hover:opacity-100 sm:opacity-0">
                  {chosen === intent.id ? 'Your path' : 'Start here'}
                </span>
              </button>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
