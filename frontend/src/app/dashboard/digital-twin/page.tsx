import type { Metadata } from 'next';
import { ClientOnly }       from '@/components/ClientOnly';
import { DigitalTwinClient } from '@/components/three/DigitalTwinClient';

export const metadata: Metadata = { title: 'Digital Twin' };

// Three.js / WebGL solo existe en el browser
export default function DigitalTwinPage() {
  return (
    <ClientOnly
      fallback={
        <div className="flex items-center justify-center h-96 rounded-xl"
             style={{ backgroundColor: '#111827', border: '1px solid #1e2d3d' }}>
          <div className="text-center">
            <div className="text-5xl mb-3 animate-pulse">🚗</div>
            <p className="text-sm" style={{ color: '#9ca3af' }}>Loading 3D Engine…</p>
          </div>
        </div>
      }
    >
      <DigitalTwinClient />
    </ClientOnly>
  );
}
