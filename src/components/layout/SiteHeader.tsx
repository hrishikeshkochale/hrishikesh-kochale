'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import type { NavItem } from '@/lib/nav';
import { emit } from './events';
import { ThemeToggle } from './ThemeToggle';

function isActive(pathname: string, href: string) {
  if (href === '/') return pathname === '/';
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function SiteHeader({ name, nav }: { name: string; nav: NavItem[] }) {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [lastPath, setLastPath] = useState(pathname);
  const menuRef = useRef<HTMLDivElement>(null);
  const [shortcut, setShortcut] = useState('Ctrl K');

  // Close menus on navigation.
  if (lastPath !== pathname) {
    setLastPath(pathname);
    setMenuOpen(false);
  }

  useEffect(() => {
    // Platform is only known in the browser; reading it after mount avoids a hydration mismatch.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (/Mac|iPhone|iPad/.test(navigator.platform)) setShortcut('⌘K');
    let last = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 8);
      setHidden(y > 320 && y > last + 4);
      if (y < last - 4) setHidden(false);
      last = y;
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!menuOpen) return;
    const previous = document.activeElement as HTMLElement | null;
    document.body.style.overflow = 'hidden';
    menuRef.current?.querySelector<HTMLElement>('a, button')?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false);
      if (e.key === 'Tab' && menuRef.current) {
        const focusable = [...menuRef.current.querySelectorAll<HTMLElement>('a, button')];
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    document.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = '';
      document.removeEventListener('keydown', onKey);
      previous?.focus();
    };
  }, [menuOpen]);

  return (
    <>
      <a href="#main" className="sr-only-focusable fixed left-4 top-4 z-[80] bg-fg px-4 py-2 text-bg">
        Skip to content
      </a>
      <header
        data-site-header
        className={`fixed inset-x-0 top-0 z-50 transition-[transform,background-color,border-color] duration-300 ${
          scrolled ? 'border-b border-line bg-bg' : 'border-b border-transparent bg-transparent'
        } ${hidden ? '-translate-y-full' : 'translate-y-0'}`}
      >
        <div className="wrap flex h-[var(--header-h)] items-center justify-between gap-6">
          <Link href="/" className="group flex items-center gap-3" aria-label={`${name}, home`}>
            <span aria-hidden="true" className="grid h-8 w-8 place-items-center rounded-[6px] bg-fg text-[0.8125rem] font-bold tracking-[-0.04em] text-bg transition-colors group-hover:bg-blue">
              HK
            </span>
            <span className="text-[1.0625rem] font-semibold leading-none tracking-[-0.02em] [font-stretch:108%]">{name}</span>
          </Link>

          <nav aria-label="Primary" className="hidden lg:block">
            <ul className="flex items-center gap-1">
              {nav
                .filter((item) => item.href !== '/')
                .map((item) => (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      aria-current={isActive(pathname, item.href) ? 'page' : undefined}
                      className="rounded-[4px] px-2.5 py-1.5 text-[0.9375rem] text-fg/85 transition-colors hover:bg-raised hover:text-fg aria-[current=page]:bg-raised aria-[current=page]:text-fg"
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
            </ul>
          </nav>

          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => emit('hk:palette')}
              className="hidden items-center gap-3 border border-line px-3 py-1.5 text-[0.8125rem] text-muted transition-colors hover:border-[var(--line-strong)] hover:text-fg sm:flex"
              aria-label="Search and navigate"
              aria-keyshortcuts="Control+K Meta+K"
            >
              Search
              <kbd className="mono text-[0.75rem]">{shortcut}</kbd>
            </button>
            <ThemeToggle />
            <button
              type="button"
              className="icon-btn lg:hidden"
              aria-expanded={menuOpen}
              aria-controls="mobile-menu"
              onClick={() => setMenuOpen(true)}
            >
              <span className="sr-only">Open menu</span>
              <svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true">
                <path d="M2 6.5h16M2 13.5h16" stroke="currentColor" strokeWidth="1.25" />
              </svg>
            </button>
          </div>
        </div>
      </header>

      {menuOpen ? (
        <div
          id="mobile-menu"
          ref={menuRef}
          role="dialog"
          aria-modal="true"
          aria-label="Menu"
          className="fixed inset-0 z-[70] overflow-y-auto bg-bg lg:hidden"
        >
          <div className="wrap flex h-[var(--header-h)] items-center justify-between">
            <span className="text-[1.0625rem] font-semibold">Menu</span>
            <button type="button" className="icon-btn" onClick={() => setMenuOpen(false)}>
              <span className="sr-only">Close menu</span>
              <svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true">
                <path d="m4 4 12 12M16 4 4 16" stroke="currentColor" strokeWidth="1.25" />
              </svg>
            </button>
          </div>
          <nav aria-label="Mobile" className="wrap pb-16 pt-6">
            <ul className="space-y-1">
              {nav.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    aria-current={isActive(pathname, item.href) ? 'page' : undefined}
                    className="block py-1.5 text-[2.25rem] font-semibold leading-tight tracking-[-0.035em] [font-stretch:110%] aria-[current=page]:text-blue"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
            <div className="mt-10 flex gap-3">
              <button type="button" className="btn" onClick={() => { setMenuOpen(false); emit('hk:palette'); }}>
                Search the site
              </button>
              <button type="button" className="btn" onClick={() => { setMenuOpen(false); emit('hk:ask'); }}>
                Ask the assistant
              </button>
            </div>
          </nav>
        </div>
      ) : null}
    </>
  );
}
