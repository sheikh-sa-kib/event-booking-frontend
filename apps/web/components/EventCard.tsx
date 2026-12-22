import Link from 'next/link';
import { clsx } from 'clsx';
import { Poster } from './Poster';
import { StatBar } from './StatBar';

export interface EventCardData {
  id: string;
  slug: string;
  title: string;
  description: string | null;
  startsAt: string;
  doorsAt: string | null;
  status: string;
  venue: {
    id: string;
    name: string;
    city: string;
  };
  minPriceCents: number;
  maxPriceCents: number;
  totalSeats: number;
  bookedSeats: number;
  heldSeats: number;
  availableSeats: number;
}

const taka = (cents: number) => `৳${(cents / 100).toLocaleString('en-US')}`;

export function EventCard({ event, featured = false }: { event: EventCardData; featured?: boolean }) {
  const date = new Date(event.startsAt);
  const when = `${date.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' })}, ${date.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })}`;
  const isSoldOut = event.availableSeats <= 0;
  const state =
    event.status === 'completed' ? 'Ended' : event.status === 'paused' ? 'Sales paused' : isSoldOut ? 'Sold out' : null;

  return (
    <Link
      href={`/events/${event.slug || event.id}`}
      className={clsx(
        'group flex flex-col overflow-hidden rounded-[var(--radius-sf)] border border-[var(--color-line)] bg-[var(--color-surface)] transition-[border-color,box-shadow] duration-200 hover:border-[var(--color-primary)] hover:shadow-[0_12px_32px_-16px_rgba(66,49,212,0.45)]',
        featured && 'sm:col-span-2 lg:col-span-3 md:flex-row'
      )}
    >
      <Poster
        slug={event.slug}
        className={clsx('w-full', featured ? 'aspect-[5/3] md:aspect-auto md:w-[55%] md:min-h-[320px]' : 'aspect-[5/3]', state && 'grayscale')}
      />
      <div className={clsx('flex flex-1 flex-col gap-3 p-5', featured && 'md:justify-center md:p-10')}>
        <p className="text-[14px] font-semibold text-[var(--color-primary)]">{when}</p>
        <h2 className={clsx('font-bold leading-tight', featured ? 'text-[28px] sm:text-[36px]' : 'text-[20px]')}>{event.title}</h2>
        <p className="text-[14px] text-[var(--color-muted)]">
          {event.venue.name}, {event.venue.city}
        </p>
        {featured && event.description && (
          <p className="max-w-prose text-[15px] leading-relaxed text-[var(--color-muted)]">{event.description}</p>
        )}

        <div className="mt-auto flex flex-col gap-2 pt-2 md:mt-0">
          <div className="flex items-baseline justify-between gap-3 text-[14px]">
            <span className="font-semibold tabular-nums">From {taka(event.minPriceCents)}</span>
            <span className={clsx('tabular-nums', state ? 'font-semibold text-[var(--color-danger)]' : 'text-[var(--color-muted)]')}>
              {state ?? `${event.availableSeats} of ${event.totalSeats} seats left`}
            </span>
          </div>
          <StatBar total={event.totalSeats} available={event.availableSeats} held={event.heldSeats} booked={event.bookedSeats} heightClass="h-1.5" />
        </div>
        {featured && !state && (
          <span className="mt-3 self-start rounded-[var(--radius-hw)] bg-[var(--color-primary)] px-5 py-3 text-[15px] font-semibold text-white transition-colors group-hover:bg-[var(--color-primary-strong)]">
            Choose seats
          </span>
        )}
      </div>
    </Link>
  );
}
