import React, { memo, useState } from 'react';
import { clsx } from 'clsx';

export type SeatStatus = 'available' | 'held_by_me' | 'held' | 'booked';

export interface SeatData {
  id: string;
  label: string;
  rowLabel: string;
  seatNumber: number;
  section: string;
  priceCents: number;
  status: SeatStatus;
}

interface SeatProps {
  seat: SeatData;
  isSelected: boolean;
  isJustTaken?: boolean;
  isPending?: boolean;
  onToggle: (seat: SeatData) => void;
  ariaRowIndex: number;
  ariaColIndex: number;
  tier?: number;
}

/** Available-seat colours, dearest price first. */
export const TIER_CLASSES = [
  'border-[#B7791F] bg-[#FFF0C9]',
  'border-[#6D5FE0] bg-[#E6E3FC]',
  'border-[#8A87A6] bg-white',
];

export const Seat = memo(function Seat({
  seat,
  isSelected,
  isJustTaken = false,
  isPending = false,
  onToggle,
  ariaRowIndex,
  ariaColIndex,
  tier = TIER_CLASSES.length - 1,
}: SeatProps) {
  const [isHovered, setIsHovered] = useState(false);
  const formattedPrice = `৳${(seat.priceCents / 100).toLocaleString('en-US')}`;

  const isSold = seat.status === 'booked';
  const isHeldByOther = seat.status === 'held';
  const isHeldByMe = seat.status === 'held_by_me';
  const isAvailable = seat.status === 'available';

  const isInteractive = isAvailable || isSelected;

  const handleClick = () => {
    if (isInteractive && !isPending) {
      onToggle(seat);
    }
  };

  const statusLabel = isSold
    ? 'sold'
    : isHeldByOther
      ? 'held by someone else'
      : isHeldByMe
        ? 'held by you'
        : isSelected
          ? 'selected'
          : 'available';

  return (
    <div
      className="relative p-[4px] flex items-center justify-center select-none"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <button
        type="button"
        role="gridcell"
        aria-rowindex={ariaRowIndex}
        aria-colindex={ariaColIndex}
        aria-selected={isSelected}
        aria-label={`Row ${seat.rowLabel} seat ${seat.seatNumber}, ${formattedPrice}, ${statusLabel}`}
        disabled={!isInteractive}
        onClick={handleClick}
        className={clsx(
          'relative w-[24px] h-[24px] rounded-[7px] flex items-center justify-center transition-colors duration-150 text-[10px] tabular-nums font-bold',

          isAvailable && !isSelected && `border ${TIER_CLASSES[tier]} text-[var(--color-ink)] hover:border-2 hover:border-[var(--color-primary)]`,
          isSelected && 'bg-[var(--color-primary)] text-white -translate-y-[2px] shadow-md',
          isHeldByMe && !isSelected && 'bg-[var(--color-seat-mine)] text-white cursor-default',
          isHeldByOther && 'bg-[var(--color-seat-gone)] cursor-not-allowed',
          isSold && 'bg-[var(--color-seat-gone)] opacity-60 cursor-not-allowed',

          // Pending in-flight mutation
          isPending && 'border-2 border-dashed border-[var(--color-primary)] bg-[rgba(200,149,46,0.15)] text-[var(--color-primary-strong)]',

          // Just taken crimson pulse
          isJustTaken && 'pulse-taken'
        )}
      >
        {/* Seat number display */}
        {isSelected ? (
          <span>{seat.seatNumber}</span>
        ) : isHeldByMe ? (
          <span>{seat.seatNumber}</span>
        ) : isHovered && isAvailable ? (
          <span>{seat.seatNumber}</span>
        ) : null}
      </button>

      {/* Tooltip anchored above seat */}
      {isHovered && (
        <div
          role="tooltip"
          className="absolute bottom-full mb-1.5 px-2 py-0.5 bg-[var(--color-ink)] text-white rounded-[var(--radius-hw)] shadow-lg pointer-events-none z-30 whitespace-nowrap"
        >
          <span className="tabular-nums text-[12px]">
            {seat.label} · <span className="text-[var(--color-marigold)] font-semibold">{formattedPrice}</span>
          </span>
        </div>
      )}
    </div>
  );
});
