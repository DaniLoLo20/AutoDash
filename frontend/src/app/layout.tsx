import type { Metadata } from 'next';
import '@/styles/globals.css';
import { Providers } from './providers';

export const metadata: Metadata = {
  title: { default: 'AutoDash', template: '%s | AutoDash' },
  description: 'Professional Vehicle Telemetry Platform',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="dark">
      <body className="font-sans bg-surface antialiased">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
