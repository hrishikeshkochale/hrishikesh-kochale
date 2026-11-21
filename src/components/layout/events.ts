'use client';

/** Tiny event bus for cross-island actions (open the palette, open the assistant, show a toast). */
export type HKEvent = 'hk:palette' | 'hk:ask' | 'hk:intro' | 'hk:toast' | 'hk:theme';

export function emit(name: HKEvent, detail?: unknown) {
  window.dispatchEvent(new CustomEvent(name, { detail }));
}

export function on(name: HKEvent, handler: (detail: unknown) => void) {
  const listener = (e: Event) => handler((e as CustomEvent).detail);
  window.addEventListener(name, listener);
  return () => window.removeEventListener(name, listener);
}

export function toast(message: string) {
  emit('hk:toast', message);
}

export function safeStorage() {
  try {
    const key = '__hk_probe__';
    window.localStorage.setItem(key, '1');
    window.localStorage.removeItem(key);
    return window.localStorage;
  } catch {
    return null;
  }
}

export function setTheme(next?: 'dark' | 'light') {
  const root = document.documentElement;
  const current = root.getAttribute('data-theme') === 'light' ? 'light' : 'dark';
  const theme = next ?? (current === 'dark' ? 'light' : 'dark');
  root.setAttribute('data-theme', theme);
  safeStorage()?.setItem('hk-theme', theme);
  emit('hk:theme', theme);
  return theme;
}
