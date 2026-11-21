'use client';

import { useEffect, useState } from 'react';
import { on, setTheme } from './events';

export function ThemeToggle({ className = '' }: { className?: string }) {
  const [theme, setThemeState] = useState<'dark' | 'light' | null>(null);

  useEffect(() => {
    const read = () => setThemeState(document.documentElement.getAttribute('data-theme') === 'light' ? 'light' : 'dark');
    read();
    return on('hk:theme', read);
  }, []);

  const next = theme === 'light' ? 'dark' : 'light';
  return (
    <button
      type="button"
      className={`icon-btn ${className}`}
      onClick={() => setTheme()}
      aria-label={theme ? `Switch to ${next} mode` : 'Switch color mode'}
      title={theme ? `Switch to ${next} mode` : undefined}
    >
      <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true">
        <circle cx="9" cy="9" r="7.25" fill="none" stroke="currentColor" strokeWidth="1.25" />
        <path d="M9 1.75a7.25 7.25 0 0 1 0 14.5Z" fill="currentColor" />
      </svg>
    </button>
  );
}
