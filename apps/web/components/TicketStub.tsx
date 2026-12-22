'use client';

import React from 'react';

interface TicketStubProps {
  childrenTop: React.ReactNode;
  childrenBottom: React.ReactNode;
  urgency?: 'calm' | 'warn' | 'danger';
  className?: string;
}

/**
 * TicketStub component per Design.md §7 & §8.
 * The ticket stub has two circular side cut-out notches and a perforated divider line.
 * When urgency reaches 'danger' (< 30s), it gains a subtle 1px danger outline.
 */
export function TicketStub({
  childrenTop,
  childrenBottom,
  urgency = 'calm',
  className = '',
}: TicketStubProps) {
  const borderClass =
    urgency === 'danger'
      ? 'border-[var(--color-danger)] shadow-[0_0_15px_rgba(224,82,82,0.2)]'
      : urgency === 'warn'
      ? 'border-[var(--color-warn)]/60'
      : 'border-[var(--color-line)]';

  return (
    <div
      className={`relative w-full max-w-[540px] mx-auto bg-[var(--color-surface)] rounded-[var(--radius-sf)] border ${borderClass} transition-colors duration-600 shadow-sm overflow-hidden ${className}`}
    >
      {/* Top Ticket Body */}
      <div className="p-6 sm:p-8">{childrenTop}</div>

      {/* Perforation Divider with Side Cutout Notches */}
      <div className="relative flex items-center justify-between w-full h-6 overflow-visible">
        {/* Left Notch */}
        <div
          aria-hidden="true"
          className="absolute -left-3 top-1/2 -translate-y-1/2 w-6 h-6 rounded-full bg-[var(--color-bg)] border border-[var(--color-line)] z-10"
        />

        {/* Perforated dashed line */}
        <div className="w-full mx-4 border-b-2 border-dashed border-[var(--color-line)]" />

        {/* Right Notch */}
        <div
          aria-hidden="true"
          className="absolute -right-3 top-1/2 -translate-y-1/2 w-6 h-6 rounded-full bg-[var(--color-bg)] border border-[var(--color-line)] z-10"
        />
      </div>

      {/* Bottom Ticket Stub (Countdown / Actions / Barcode / Reference) */}
      <div className="p-6 sm:p-8 bg-[var(--color-surface)]/80">{childrenBottom}</div>
    </div>
  );
}
