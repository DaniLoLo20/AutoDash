import type { Metadata } from 'next';
import { ClientOnly }     from '@/components/ClientOnly';
import { CockpitDisplay } from '@/components/cockpit/CockpitDisplay';

export const metadata: Metadata = { title: 'Cockpit' };

// CockpitDisplay usa Math.sin/cos para las agujas SVG
// → debe renderizarse solo en el browser para evitar float mismatch
export default function CockpitPage() {
  return (
    <ClientOnly
      fallback={
        <div className="flex items-center justify-center h-96 rounded-xl"
             style={{ backgroundColor: '#111827', border: '1px solid #1e2d3d' }}>
          <div className="text-center">
            <div className="text-5xl mb-3 animate-pulse">🎛️</div>
            <p className="text-sm" style={{ color: '#9ca3af' }}>Loading Cockpit…</p>
          </div>
        </div>
      }
    >
      <CockpitDisplay />
    </ClientOnly>
  );
}
