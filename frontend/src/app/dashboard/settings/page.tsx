import type { Metadata } from 'next';
import { ClientOnly }   from '@/components/ClientOnly';
import { SettingsShell } from '@/components/settings/SettingsShell';

export const metadata: Metadata = { title: 'Settings' };

export default function SettingsPage() {
  return (
    <ClientOnly
      fallback={
        <div className="max-w-5xl mx-auto space-y-6">
          <div>
            <div className="h-8 w-32 rounded-lg animate-pulse" style={{ backgroundColor: '#1e2d3d' }} />
            <div className="h-4 w-56 rounded mt-2 animate-pulse" style={{ backgroundColor: '#1e2d3d' }} />
          </div>
          <div className="flex gap-6">
            <div className="w-56 space-y-2">
              {[1,2,3,4].map(i => (
                <div key={i} className="h-14 rounded-xl animate-pulse" style={{ backgroundColor: '#111827' }} />
              ))}
            </div>
            <div className="flex-1 space-y-4">
              {[1,2,3].map(i => (
                <div key={i} className="h-48 rounded-xl animate-pulse" style={{ backgroundColor: '#111827' }} />
              ))}
            </div>
          </div>
        </div>
      }
    >
      <SettingsShell />
    </ClientOnly>
  );
}
