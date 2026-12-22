'use client';

import { useQuery } from '@tanstack/react-query';
import { EventCard, EventCardData } from '@/components/EventCard';

interface EventsResponse {
  items: EventCardData[];
  nextCursor: string | null;
}

export default function HomePage() {
  const { data, isLoading, error, refetch } = useQuery<EventsResponse>({
    queryKey: ['events'],
    queryFn: async () => {
      const res = await fetch('/api/events');
      if (!res.ok) throw new Error('Failed to fetch events');
      return res.json();
    },
  });

  // Lead with something that can still be booked
  const events = data?.items ?? [];
  const featured = events.find((e) => e.status === 'on_sale' && e.availableSeats > 0);
  const ordered = featured ? [featured, ...events.filter((e) => e !== featured)] : events;

  return (
    <div className="mx-auto w-full max-w-[1160px] px-4 py-10 sm:px-6 sm:py-14 md:px-8">
      <header className="mb-10 max-w-2xl">
        <h1 className="text-[36px] font-extrabold leading-[1.05] sm:text-[56px]">Pick the exact seat you want</h1>
        <p className="mt-4 text-[16px] leading-relaxed text-[var(--color-muted)] sm:text-[18px]">
          Concerts and theatre in Dhaka, on a live seat map. A seat you hold is yours for 10 minutes and cannot be sold to anyone else.
        </p>
      </header>

      {isLoading && (
        <div role="status">
          <div className="sweep-line mb-3 rounded-full" />
          <p className="mb-6 text-[14px] text-[var(--color-muted)]">
            Loading events. After a quiet spell the server can take up to a minute to wake up.
          </p>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3" aria-hidden="true">
            {[0, 1, 2].map((i) => (
              <div key={i} className="h-[360px] rounded-[var(--radius-sf)] bg-[var(--color-sunk)]" />
            ))}
          </div>
        </div>
      )}

      {error && (
        <div role="alert" className="rounded-[var(--radius-sf)] border border-[var(--color-danger)] bg-[var(--color-surface)] p-6">
          <h2 className="text-[20px] font-bold">Events did not load</h2>
          <p className="mt-1 text-[15px] text-[var(--color-muted)]">The booking server did not answer. It may still be waking up.</p>
          <button type="button" onClick={() => refetch()} className="mt-4 rounded-[var(--radius-hw)] bg-[var(--color-primary)] px-4 py-2.5 text-[14px] font-semibold text-white hover:bg-[var(--color-primary-strong)]">
            Try again
          </button>
        </div>
      )}

      {data && (
        <section aria-label="Events" className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {ordered.length === 0 ? (
            <p className="col-span-full py-16 text-center text-[18px] text-[var(--color-muted)]">No events are on sale right now.</p>
          ) : (
            ordered.map((event) => <EventCard key={event.id} event={event} featured={event === featured} />)
          )}
        </section>
      )}
    </div>
  );
}
