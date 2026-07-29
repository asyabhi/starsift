import type { Metadata } from 'next';
import { Analytics } from '@vercel/analytics/next';
import './globals.css';

export const metadata: Metadata = {
  title: 'StarSift — a celestial consensus engine',
  description:
    'Gather every sign\u2019s horoscope for one day, sort them by what they actually say, and pick your day by vibe instead of by birthday.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        {children}
        <Analytics />
      </body>
    </html>
  );
}
