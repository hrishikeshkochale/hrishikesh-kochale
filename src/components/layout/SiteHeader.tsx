'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { lifeNav, primaryNav } from '@/lib/nav';
import { emit } from './events';
import { ThemeToggle } from './ThemeToggle';

function isActive(pathname: string, href: string) {
  if (href === '/') return pathname === '/';
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function SiteHeader({ name }: { name: string }) {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [lifeOpen, setLifeOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [lastPath, setLastPath] = useState(pathname);
  const lifeRef = useRef<HTMLLIElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const [shortcut, setShortcut] = useState('Ctrl K');

  // Close menus on navigation.
  if (lastPath !== pathname) {
    setLastPath(pathname);
    setLifeOpen(false);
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
    if (!lifeOpen) return;
    const onDoc = (e: MouseEvent) => {
      if (!lifeRef.current?.contains(e.target as Node)) setLifeOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setLifeOpen(false);
        lifeRef.current?.querySelector<HTMLButtonElement>('button')?.focus();
      }
    };
    document.addEventListener('mousedown', onDoc);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDoc);
      document.removeEventListener('keydown', onKey);
    };
  }, [lifeOpen]);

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
        } ${hidden && !lifeOpen ? '-translate-y-full' : 'translate-y-0'}`}
      >
        <div className="wrap flex h-[var(--header-h)] items-center justify-between gap-6">
          <Link href="/" className="group flex items-baseline gap-3" aria-label={`${name}, home`}>
            <span className="font-serif text-[1.375rem] leading-none tracking-[-0.01em]">
              Hrishikesh <span className="person ink-muted transition-colors group-hover:text-gold">Kochale</span>
            </span>
          </Link>

          <nav aria-label="Primary" className="hidden lg:block">
            <ul className="flex items-center gap-1">
              {primaryNav
                .filter((item) => item.href !== '/')
                .map((item) =>
                  item.children ? (
                    <li
                      key={item.href}
                      ref={lifeRef}
                      className="relative"
                      onMouseEnter={() => setLifeOpen(true)}
                      onMouseLeave={() => setLifeOpen(false)}
                    >
                      <div className="flex items-center">
                        <Link
                          href={item.href}
                          aria-current={isActive(pathname, item.href) ? 'page' : undefined}
                          className="link-quiet px-2 py-2 text-[0.9375rem] aria-[current=page]:bg-[length:100%_1px]"
                        >
                          {item.label}
                        </Link>
                        <button
                          type="button"
                          className="-ml-1 grid h-8 w-6 place-items-center text-muted hover:text-fg"
                          aria-expanded={lifeOpen}
                          aria-controls="life-menu"
                          aria-label="Life sections"
                          onClick={() => setLifeOpen((o) => !o)}
                        >
                          <svg width="10" height="10" viewBox="0 0 10 10" aria-hidden="true" className={`transition-transform ${lifeOpen ? 'rotate-180' : ''}`}>
                            <path d="M1.5 3.5 5 7l3.5-3.5" fill="none" stroke="currentColor" strokeWidth="1.25" />
                          </svg>
                        </button>
                      </div>
                      <div
                        id="life-menu"
                        hidden={!lifeOpen}
                        className="absolute left-1/2 top-full w-[22rem] -translate-x-1/2 pt-3"
                        data-world="person"
                      >
                        <ul className="border border-line bg-bg p-2">
                          {lifeNav.map((child) => (
                            <li key={child.href}>
                              <Link
                                href={child.href}
                                aria-current={isActive(pathname, child.href) ? 'page' : undefined}
                                className="group flex items-baseline justify-between gap-4 px-3 py-2.5 hover:bg-raised"
                              >
                                <span className="text-[0.9375rem]">{child.label}</span>
                                <span className="person font-serif text-[0.9375rem] text-muted group-hover:text-gold">{child.description}</span>
                              </Link>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </li>
                  ) : (
                    <li key={item.href}>
                      <Link
                        href={item.href}
                        aria-current={isActive(pathname, item.href) ? 'page' : undefined}
                        className="link-quiet px-2 py-2 text-[0.9375rem] aria-[current=page]:bg-[length:100%_1px]"
                      >
                        {item.label}
                      </Link>
                    </li>
                  ),
                )}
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
            <span className="font-serif text-[1.375rem]">Menu</span>
            <button type="button" className="icon-btn" onClick={() => setMenuOpen(false)}>
              <span className="sr-only">Close menu</span>
              <svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true">
                <path d="m4 4 12 12M16 4 4 16" stroke="currentColor" strokeWidth="1.25" />
              </svg>
            </button>
          </div>
          <nav aria-label="Mobile" className="wrap pb-16 pt-6">
            <ul className="space-y-1">
              {primaryNav.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    aria-current={isActive(pathname, item.href) ? 'page' : undefined}
                    className="block py-1.5 font-serif text-[2.5rem] font-light leading-tight aria-[current=page]:text-gold"
                  >
                    {item.label}
                  </Link>
                  {item.children ? (
                    <ul className="mb-3 ml-1 mt-1 grid grid-cols-2 gap-x-6 gap-y-1">
                      {item.children.map((child) => (
                        <li key={child.href}>
                          <Link href={child.href} className="person block py-1 font-serif text-[1.25rem] text-muted">
                            {child.label}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  ) : null}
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
