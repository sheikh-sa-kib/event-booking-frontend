import type { Metadata } from 'next';
import './globals.css';
import { Bricolage_Grotesque, Figtree } from 'next/font/google';

const display = Bricolage_Grotesque({ subsets: ['latin'], variable: '--font-bricolage' });
const body = Figtree({ subsets: ['latin'], variable: '--font-figtree' });

export const metadata: Metadata = {
  title: 'SeatLock | Book your exact seat',
  description: 'Pick your seat on a live map for concerts and theatre in Dhaka. Held seats cannot be sold to anyone else.',
};

import { Providers } from './providers';
import { Header } from '@/components/Header';

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${display.variable} ${body.variable}`} suppressHydrationWarning>
      <body className="min-h-screen bg-[var(--color-surface)] text-[var(--color-ink)] font-[family-name:var(--font-interface)] antialiased flex flex-col">
        {/* Wakes the free Render backend early; it sleeps after 15 idle minutes. */}
        <img src="https://event-booking-backend-rp8h.onrender.com/healthz" alt="" hidden />
        <Providers>
          <Header />
          <main className="flex-1 w-full">{children}</main>
        </Providers>
      </body>
    </html>
  );
}
