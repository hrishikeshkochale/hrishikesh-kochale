'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useId, useMemo, useRef, useState } from 'react';
import type { PaletteItem } from '@/lib/nav';
import { emit, on, safeStorage, setTheme, toast } from './events';

const GROUP_ORDER: PaletteItem['group'][] = ['Pages', 'Projects', 'Journal', 'Life', 'Actions'];

function score(item: PaletteItem, query: string): number {
  if (!query) return 1;
  const haystack = `${item.label} ${item.keywords ?? ''} ${item.group}`.toLowerCase();
  const tokens = query.toLowerCase().split(/\s+/).filter(Boolean);
  let total = 0;
  for (const t of tokens) {
    const idx = haystack.indexOf(t);
    if (idx === -1) return 0;
    total += item.label.toLowerCase().startsWith(t) ? 3 : idx === 0 || haystack[idx - 1] === ' ' ? 2 : 1;
  }
  return total;
}

/** A hidden command: humming a note, because the site owner sings. */
function hum() {
  try {
    const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    const ctx = new Ctx();
    const now = ctx.currentTime;
    [293.66, 369.99, 440].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0, now + i * 0.18);
      gain.gain.linearRampToValueAtTime(0.08, now + i * 0.18 + 0.08);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.18 + 1.6);
      osc.connect(gain).connect(ctx.destination);
      osc.start(now + i * 0.18);
      osc.stop(now + i * 0.18 + 1.7);
    });
    toast('D major, softly. You found a hidden command.');
  } catch {
    toast('Audio is not available in this browser.');
  }
}

export function CommandPalette({ items, email }: { items: PaletteItem[]; email?: string | null }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [active, setActive] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const restoreRef = useRef<HTMLElement | null>(null);
  const listId = useId();

  const allItems = useMemo<PaletteItem[]>(() => {
    const extra: PaletteItem[] = email ? [{ id: 'a-email', label: 'Copy email address', group: 'Actions', action: 'copy-email', keywords: 'email contact' }] : [];
    return [...items, ...extra];
  }, [items, email]);

  const results = useMemo(() => {
    const q = query.trim();
    if (q.toLowerCase() === 'hum' || q.toLowerCase() === 'sing') {
      return [{ id: 'egg-hum', label: 'Hum a note', group: 'Actions', hint: 'Turn your sound on' } as PaletteItem];
    }
    return allItems
      .map((item) => ({ item, s: score(item, q) }))
      .filter((r) => r.s > 0)
      .sort((a, b) => (q ? b.s - a.s : GROUP_ORDER.indexOf(a.item.group) - GROUP_ORDER.indexOf(b.item.group)))
      .map((r) => r.item)
      .slice(0, q ? 12 : 40);
  }, [allItems, query]);

  const openPalette = () => {
    restoreRef.current = document.activeElement as HTMLElement | null;
    setQuery('');
    setActive(0);
    setOpen(true);
  };

  useEffect(() => on('hk:palette', () => openPalette()), []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const typing = target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable);
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        if (open) setOpen(false);
        else openPalette();
      } else if (e.key === '/' && !typing && !open) {
        e.preventDefault();
        openPalette();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  useEffect(() => {
    if (open) {
      document.body.style.overflow = 'hidden';
      requestAnimationFrame(() => inputRef.current?.focus());
    } else {
      document.body.style.overflow = '';
      restoreRef.current?.focus?.();
    }
  }, [open]);

  useEffect(() => {
    listRef.current?.querySelector<HTMLElement>(`[data-index="${active}"]`)?.scrollIntoView({ block: 'nearest' });
  }, [active]);

  const run = (item: PaletteItem | undefined) => {
    if (!item) return;
    setOpen(false);
    if (item.id === 'egg-hum') return hum();
    if (item.href) return router.push(item.href);
    switch (item.action) {
      case 'theme': {
        const t = setTheme();
        toast(`${t === 'dark' ? 'Dark' : 'Light'} mode`);
        break;
      }
      case 'ask':
        emit('hk:ask');
        break;
      case 'replay-intro':
        safeStorage()?.removeItem('hk-intro-seen');
        if (window.location.pathname === '/') emit('hk:intro');
        else router.push('/?intro=1');
        break;
      case 'copy-email':
        if (email)
          navigator.clipboard
            ?.writeText(email)
            .then(() => toast('Email address copied'))
            .catch(() => toast(email));
        break;
    }
  };

  if (!open) return null;

  let lastGroup = '';
  return (
    <div className="fixed inset-0 z-[75] flex items-start justify-center bg-[rgb(11_13_16/0.6)] px-4 pt-[12vh]" onMouseDown={() => setOpen(false)}>
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Search and navigate"
        className="w-full max-w-[38rem] border border-line bg-bg shadow-[0_30px_80px_rgb(0_0_0/0.45)]"
        onMouseDown={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 border-b border-line px-5">
          <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true" className="shrink-0 text-muted">
            <circle cx="7" cy="7" r="5.25" fill="none" stroke="currentColor" strokeWidth="1.25" />
            <path d="m11 11 3.5 3.5" stroke="currentColor" strokeWidth="1.25" />
          </svg>
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setActive(0);
            }}
            onKeyDown={(e) => {
              if (e.key === 'ArrowDown') {
                e.preventDefault();
                setActive((a) => Math.min(results.length - 1, a + 1));
              } else if (e.key === 'ArrowUp') {
                e.preventDefault();
                setActive((a) => Math.max(0, a - 1));
              } else if (e.key === 'Enter') {
                e.preventDefault();
                run(results[active]);
              } else if (e.key === 'Escape') {
                e.preventDefault();
                setOpen(false);
              }
            }}
            role="combobox"
            aria-expanded="true"
            aria-controls={listId}
            aria-activedescendant={results[active] ? `${listId}-${results[active].id}` : undefined}
            aria-autocomplete="list"
            placeholder="Search pages, projects, articles, recipes"
            className="h-14 w-full bg-transparent text-[1.0625rem] outline-none placeholder:text-muted"
          />
          <kbd className="mono text-[0.6875rem] text-muted">Esc</kbd>
        </div>
        <ul ref={listRef} id={listId} role="listbox" aria-label="Results" className="max-h-[52vh] overflow-y-auto py-2">
          {results.length === 0 ? (
            <li className="px-5 py-6 text-muted" role="presentation">
              Nothing matches “{query}”. Try a page name, a project or a topic.
            </li>
          ) : (
            results.map((item, i) => {
              const header = item.group !== lastGroup && !query ? item.group : null;
              lastGroup = item.group;
              return (
                <li key={item.id} role="presentation">
                  {header ? <p className="label px-5 pb-1 pt-3" aria-hidden="true">{header}</p> : null}
                  <div
                    id={`${listId}-${item.id}`}
                    role="option"
                    aria-selected={i === active}
                    data-index={i}
                    onMouseMove={() => setActive(i)}
                    onClick={() => run(item)}
                    className={`mx-2 flex cursor-pointer items-center justify-between gap-4 px-3 py-2.5 ${i === active ? 'bg-raised' : ''}`}
                  >
                    <span className="truncate">{item.label}</span>
                    <span className="meta shrink-0">{item.hint ?? (query ? item.group : '')}</span>
                  </div>
                </li>
              );
            })
          )}
        </ul>
        <div className="flex items-center justify-between border-t border-line px-5 py-2.5 text-[0.75rem] text-muted">
          <span>
            <kbd className="mono">↑</kbd> <kbd className="mono">↓</kbd> to move, <kbd className="mono">Enter</kbd> to open
          </span>
          <span>
            Press <kbd className="mono">/</kbd> anywhere
          </span>
        </div>
      </div>
    </div>
  );
}
