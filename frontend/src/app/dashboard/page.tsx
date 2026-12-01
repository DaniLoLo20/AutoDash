import type { Metadata } from 'next';
import { ClientOnly }     from '@/components/ClientOnly';
import { DashboardClient } from '@/components/dashboard/DashboardClient';

export const metadata: Metadata = { title: 'Dashboard' };

export default function DashboardPage() {
  return (
    <ClientOnly>
      <DashboardClient />
    </ClientOnly>
  );
}
