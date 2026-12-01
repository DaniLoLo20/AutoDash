'use client';

import { DashboardNav }    from '@/components/dashboard/DashboardNav';
import { DashboardHeader } from '@/components/dashboard/DashboardHeader';

// 'use client' evita el hydration mismatch de los stores de Zustand
// que leen localStorage en el browser
export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex h-screen bg-surface overflow-hidden">
      <DashboardNav />
      <div className="flex flex-col flex-1 overflow-hidden">
        <DashboardHeader />
        <main className="flex-1 overflow-y-auto scrollbar-thin p-6 bg-surface bg-grid-subtle">
          {children}
        </main>
      </div>
    </div>
  );
}
