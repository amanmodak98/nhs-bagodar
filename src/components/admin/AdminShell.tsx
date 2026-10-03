'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { Logo } from '@/components/ui/Logo';
import { SCHOOL } from '@/lib/content';

const NAV = [
  { href: '/admin', label: 'Overview', labelShort: 'Home' },
  { href: '/admin/notices', label: 'Notices & circulars', labelShort: 'Notices' },
  { href: '/admin/faculty', label: 'Faculty', labelShort: 'Faculty' },
  { href: '/admin/disclosure', label: 'Public disclosure', labelShort: 'Disclosure' },
  { href: '/admin/inquiries', label: 'Inquiries', labelShort: 'Inquiries' },
];

export function AdminShell({ username, children }: { username: string; children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuBtnRef = useRef<HTMLButtonElement | null>(null);

  async function logout() {
    await fetch('/api/admin/logout', { method: 'POST' });
    router.push('/admin/login');
    router.refresh();
  }

  // Close menu on navigation.
  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  // Lock body scroll + close on Escape while menu is open.
  useEffect(() => {
    if (!menuOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMenuOpen(false);
        menuBtnRef.current?.focus();
      }
    };
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = prev;
    };
  }, [menuOpen]);

  const activeHref = (n: { href: string }) =>
    n.href === '/admin' ? pathname === '/admin' : pathname.startsWith(n.href);

  return (
    <div className="min-h-screen bg-paper text-ink flex flex-col">
      <header className="border-b border-rule bg-sand-100 sticky top-0 z-30">
        <div className="px-4 xs:px-6 py-2.5 flex items-center justify-between gap-2 xs:gap-3">
          <div className="flex items-center gap-2 xs:gap-3 min-w-0">
            {/* Mobile menu trigger */}
            <button
              ref={menuBtnRef}
              type="button"
              onClick={() => setMenuOpen((v) => !v)}
              className="lg:hidden inline-flex items-center justify-center w-11 h-11 -ml-2 text-ink hover:text-forest-800 hover:bg-sand-200 rounded-sm"
              aria-label={menuOpen ? 'Close admin menu' : 'Open admin menu'}
              aria-expanded={menuOpen}
              aria-controls="admin-mobile-nav"
            >
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
                {menuOpen ? (
                  <path d="M18 6 6 18M6 6l12 12" strokeLinecap="round" />
                ) : (
                  <>
                    <line x1="3" y1="6" x2="21" y2="6" />
                    <line x1="3" y1="12" x2="21" y2="12" />
                    <line x1="3" y1="18" x2="21" y2="18" />
                  </>
                )}
              </svg>
            </button>
            <div className="w-9 h-9 xs:w-11 xs:h-11">
              <Logo size="nav" />
            </div>
            <div className="leading-tight min-w-0">
              <div className="font-display text-sm xs:text-base text-ink truncate">{SCHOOL.name}</div>
              <div className="text-[10px] uppercase tracking-institutional text-slate-500 mt-0.5 truncate">
                Admin · Bagodar
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2 xs:gap-3 md:gap-4 text-sm shrink-0">
            <span className="hidden md:inline text-slate-600">
              Hi, <strong className="text-ink">{username}</strong>
            </span>
            <Link
              href="/"
              target="_blank"
              className="hidden xs:inline-flex items-center min-h-[44px] min-w-[44px] px-2 text-slate-600 hover:text-forest-800"
            >
              View site ↗
            </Link>
            <button
              onClick={logout}
              className="inline-flex items-center min-h-[44px] min-w-[44px] px-3 text-xs xs:text-sm border border-ink text-ink hover:bg-ink hover:text-paper rounded-sm transition-colors"
            >
              Sign out
            </button>
          </div>
        </div>
      </header>

      {/* Mobile nav sheet (overlay drawer) */}
      {menuOpen && (
        <div
          id="admin-mobile-nav"
          role="dialog"
          aria-modal="true"
          aria-label="Admin navigation"
          className="lg:hidden fixed inset-0 z-40 bg-black/40"
          onClick={() => setMenuOpen(false)}
        >
          <aside
            className="absolute top-0 left-0 bottom-0 w-72 max-w-[85%] bg-paper shadow-xl overflow-y-auto overscroll-contain safe-bottom"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-4 border-b border-rule flex items-center justify-between">
              <div>
                <div className="eyebrow text-amber-600">Admin</div>
                <div className="font-display text-base text-ink mt-1">Sections</div>
              </div>
              <button
                type="button"
                onClick={() => setMenuOpen(false)}
                className="inline-flex items-center justify-center w-11 h-11 -mr-2 text-ink hover:text-forest-800"
                aria-label="Close menu"
              >
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
                  <path d="M18 6 6 18M6 6l12 12" strokeLinecap="round" />
                </svg>
              </button>
            </div>
            <nav className="px-3 py-3 space-y-1">
              {NAV.map((n) => {
                const active = activeHref(n);
                return (
                  <Link
                    key={n.href}
                    href={n.href}
                    className={
                      'flex items-center min-h-[44px] px-4 py-2 text-sm rounded-sm border ' +
                      (active
                        ? 'bg-forest-800 text-sand-100 border-forest-800 font-medium'
                        : 'border-transparent text-ink hover:bg-sand-100')
                    }
                  >
                    <span className="flex-1">{n.label}</span>
                    {active ? (
                      <span className="text-amber-400" aria-hidden>●</span>
                    ) : null}
                  </Link>
                );
              })}
            </nav>
            <div className="px-5 py-4 border-t border-rule text-xs text-slate-500">
              Signed in as <strong className="text-ink">{username}</strong>
            </div>
          </aside>
        </div>
      )}

      <div className="flex-1 flex">
        {/* Desktop side nav */}
        <aside className="hidden lg:block w-56 border-r border-rule bg-sand-50 px-4 py-6 shrink-0">
          <nav className="space-y-1">
            {NAV.map((n) => {
              const active = activeHref(n);
              return (
                <Link
                  key={n.href}
                  href={n.href}
                  className={
                    'flex items-center min-h-[40px] px-3 py-2 text-sm rounded-sm border ' +
                    (active
                      ? 'bg-forest-800 text-sand-100 border-forest-800 font-medium'
                      : 'border-transparent text-ink hover:bg-sand-100 hover:border-rule')
                  }
                >
                  {n.label}
                </Link>
              );
            })}
          </nav>
          <div className="mt-6 pt-6 border-t border-rule text-xs text-slate-500">
            Signed in as <strong className="text-ink">{username}</strong>
          </div>
        </aside>

        <main className="flex-1 min-w-0 px-4 xs:px-6 py-6 md:py-8">
          {/* Compact top tabs for sm-md (between mobile drawer and lg sidebar) */}
          <nav className="lg:hidden hidden sm:flex mb-5 overflow-x-auto scrollbar-none border-b border-rule" aria-label="Admin sections">
            {NAV.map((n) => {
              const active = activeHref(n);
              return (
                <Link
                  key={n.href}
                  href={n.href}
                  className={
                    'whitespace-nowrap px-3 py-2.5 text-sm border-b-2 -mb-px transition-colors ' +
                    (active
                      ? 'border-amber-500 text-forest-800 font-medium'
                      : 'border-transparent text-slate-600 hover:text-ink hover:border-rule')
                  }
                >
                  {n.labelShort}
                </Link>
              );
            })}
          </nav>

          {children}
        </main>
      </div>
    </div>
  );
}