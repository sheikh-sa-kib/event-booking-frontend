'use client';

import React, { useState } from 'react';
import Link from 'next/link';

// Only same-origin paths, so ?next= can't bounce the user to another site
function safeNext(next?: string): string {
  return next && /^\/(?![/\\])/.test(next) ? next : '/'; // not //host or /\host
}

const inputClass =
  'w-full px-3 py-2.5 bg-[var(--color-surface)] border border-[var(--color-line)] rounded-[var(--radius-hw)] text-[16px] text-[var(--color-ink)] focus:outline-none focus:border-[var(--color-primary)]';
const labelClass = 'flex flex-col gap-1.5 text-[13px] text-[var(--color-muted)]';

export function AuthForm({ mode, next }: { mode: 'sign-in' | 'sign-up'; next?: string | undefined }) {
  const isSignUp = mode === 'sign-up';
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setPending(true);
    setError(null);
    try {
      const res = await fetch(`/api/auth/${isSignUp ? 'register' : 'login'}`, {
        method: 'POST',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
          // register is idempotent (TechSpec §7); login is exempt
          ...(isSignUp ? { 'Idempotency-Key': crypto.randomUUID() } : {}),
        },
        body: JSON.stringify(Object.fromEntries(new FormData(e.currentTarget))),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => null);
        const fieldErrors = Object.values(data?.error?.details?.issues ?? {}).flat();
        throw new Error(
          (fieldErrors[0] as string | undefined) ?? data?.error?.message ?? 'Something went wrong. Try again.'
        );
      }
      // Full navigation so the header re-reads /api/me with the new session cookie
      window.location.assign(safeNext(next));
    } catch (err) {
      setError((err as Error).message);
      setPending(false);
    }
  }

  const other = isSignUp ? '/sign-in' : '/sign-up';

  return (
    <main className="w-full min-h-[80vh] flex items-center justify-center px-4 py-10">
      <form
        onSubmit={handleSubmit}
        className="max-w-md w-full p-8 bg-[var(--color-surface)] border border-[var(--color-line)] rounded-[var(--radius-sf)] flex flex-col gap-4 font-[family-name:var(--font-interface)]"
      >
        <h1 className="text-[26px] font-semibold text-[var(--color-ink)] font-[family-name:var(--font-display)]">
          {isSignUp ? 'Create an account' : 'Sign in'}
        </h1>

        {error && (
          <p role="alert" className="text-[13px] text-[var(--color-danger)]">
            {error}
          </p>
        )}

        {isSignUp && (
          <label className={labelClass}>
            Name
            <input name="name" required maxLength={120} autoComplete="name" className={inputClass} />
          </label>
        )}
        <label className={labelClass}>
          Email
          <input name="email" type="email" required autoComplete="email" className={inputClass} />
        </label>
        <label className={labelClass}>
          Password
          <input
            name="password"
            type="password"
            required
            minLength={isSignUp ? 10 : 1}
            autoComplete={isSignUp ? 'new-password' : 'current-password'}
            className={inputClass}
          />
        </label>

        <button
          type="submit"
          disabled={pending}
          className="mt-2 py-3 bg-[var(--color-primary)] hover:bg-[var(--color-primary-strong)] disabled:opacity-50 text-[var(--color-surface)] font-semibold rounded-[var(--radius-hw)] transition-colors text-[14px]"
        >
          {pending ? 'Please wait…' : isSignUp ? 'Create account' : 'Sign in'}
        </button>

        <p className="text-[13px] text-[var(--color-muted)] text-center">
          {isSignUp ? 'Already have an account?' : 'New here?'}{' '}
          <Link
            href={next ? `${other}?next=${encodeURIComponent(next)}` : other}
            className="text-[var(--color-primary)] hover:underline"
          >
            {isSignUp ? 'Sign in' : 'Create an account'}
          </Link>
        </p>
      </form>
    </main>
  );
}
