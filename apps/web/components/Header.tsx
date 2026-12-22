'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { clsx } from 'clsx';

interface UserSession {
  id: string;
  email: string;
  name: string;
  role: string;
}

export function Header() {
  const pathname = usePathname();
  const [health, setHealth] = useState<'up' | 'down' | 'checking'>('checking');
  const [user, setUser] = useState<UserSession | null>(null);

  // Poll /healthz every 30s
  useEffect(() => {
    let mounted = true;

    async function checkHealth() {
      try {
        const res = await fetch('/api/healthz', { cache: 'no-store' });
        if (!res.ok) throw new Error('Health check failed');
        const data = await res.json();
        if (mounted) {
          setHealth(data.db === 'up' && data.redis === 'up' ? 'up' : 'down');
        }
      } catch {
        if (mounted) setHealth('down');
      }
    }

    checkHealth();
    const timer = setInterval(checkHealth, 30000);
    return () => {
      mounted = false;
      clearInterval(timer);
    };
  }, []);

  // Fetch /api/me on focus/mount
  useEffect(() => {
    let mounted = true;

    async function fetchUser() {
      try {
        const res = await fetch('/api/me', {
          credentials: 'include',
          cache: 'no-store',
        });
        if (res.ok) {
          const data = await res.json();
          if (mounted) setUser(data.user);
        } else {
          if (mounted) setUser(null);
        }
      } catch {
        if (mounted) setUser(null);
      }
    }

    fetchUser();
    window.addEventListener('focus', fetchUser);
    return () => {
      mounted = false;
      window.removeEventListener('focus', fetchUser);
    };
  }, []);

  const handleLogout = async () => {
    try {
      await fetch('/api/auth/logout', {
        method: 'POST',
        credentials: 'include',
      });
      setUser(null);
      window.location.reload();
    } catch {
      // ignore
    }
  };

  return (
    <>
      {/* Downtime Alert Banner per AppFlow.md §6.6 */}
      {health === 'down' && (
        <div className="w-full bg-[var(--color-danger)] text-[var(--color-surface)] px-4 py-1.5 text-center text-[12px] font-semibold font-[family-name:var(--font-interface)]">
          Booking system is temporarily unavailable. Seat maps are read-only.
        </div>
      )}

      <header className="w-full border-b border-[var(--color-line)] bg-[var(--color-surface)]/90 backdrop-blur-md sticky top-0 z-30">
        <div className="max-w-[1160px] mx-auto px-4 sm:px-6 md:px-8 h-16 gap-3 flex items-center justify-between">
          {/* Brand */}
          <div className="flex items-center gap-4 sm:gap-8">
            <Link href="/" className="flex items-center gap-2 group">
              <span className="font-[family-name:var(--font-marquee)] text-[20px] sm:text-[22px] font-semibold text-[var(--color-ink)] group-hover:text-[var(--color-primary-strong)] transition-colors">
                SeatLock
              </span>
              <span className="w-1.5 h-1.5 rounded-full bg-[var(--color-primary)] inline-block mt-1" />
            </Link>

            {/* Navigation links */}
            <nav className="flex items-center gap-3 sm:gap-6 whitespace-nowrap text-[14px] text-[14px] font-[family-name:var(--font-interface)]">
              <Link
                href="/"
                className={clsx(
                  'transition-colors',
                  pathname === '/'
                    ? 'text-[var(--color-primary)]'
                    : 'text-[var(--color-muted)] hover:text-[var(--color-ink)]'
                )}
              >
                Events
              </Link>
              {/* The lab is disabled by the API in production, so only link it in development */}
              {process.env.NODE_ENV !== 'production' && (
                <Link
                  href="/lab"
                  className={clsx(
                    'transition-colors flex items-center gap-1.5',
                    pathname === '/lab'
                      ? 'text-[var(--color-primary)]'
                      : 'text-[var(--color-muted)] hover:text-[var(--color-ink)]'
                  )}
                >
                  <span>Lab</span>
                </Link>
              )}
              {user && (
                <Link href="/bookings" className={clsx('transition-colors', pathname.startsWith('/bookings') ? 'text-[var(--color-primary)]' : 'text-[var(--color-muted)] hover:text-[var(--color-ink)]')}>
                  Bookings
                </Link>
              )}
              <Link
                href="/organizer"
                className={clsx(
                  'transition-colors',
                  pathname === '/organizer'
                    ? 'text-[var(--color-primary)]'
                    : 'text-[var(--color-muted)] hover:text-[var(--color-ink)]'
                )}
              >
                Dashboard
              </Link>
            </nav>
          </div>

          {/* Right rail: Health dot + Auth status */}
          <div className="flex items-center gap-4 text-[13px] font-[family-name:var(--font-interface)]">
            {/* Auth / Profile */}
            {user ? (
              <div className="flex items-center gap-3">
                <span className="text-[var(--color-ink)] font-medium text-[13px] hidden sm:inline">
                  {user.name || user.email}
                </span>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="px-2.5 py-1 text-[12px] text-[var(--color-muted)] hover:text-[var(--color-ink)] border border-[var(--color-line)] hover:border-[var(--color-faint)] rounded-[var(--radius-hw)] transition-colors cursor-pointer"
                >
                  Sign out
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Link
                  href="/sign-in"
                  className="whitespace-nowrap px-2 sm:px-3 py-1.5 text-[13px] text-[var(--color-ink)] hover:text-[var(--color-primary-strong)] transition-colors"
                >
                  Sign in
                </Link>
                <Link
                  href="/sign-up"
                  className="hidden sm:inline-block px-3 py-1.5 bg-[var(--color-surface)] hover:bg-[var(--color-primary-soft)] border border-[var(--color-line)] text-[var(--color-primary-strong)] text-[12px] font-semibold rounded-[var(--radius-hw)] transition-colors"
                >
                  Register
                </Link>
              </div>
            )}
          </div>
        </div>
      </header>
    </>
  );
}
