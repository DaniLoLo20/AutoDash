'use client';

import dynamic from 'next/dynamic';

// Three.js / WebGL cannot run in SSR — load only in the browser
export const DigitalTwinLazy = dynamic(
  () => import('./DigitalTwinClient').then(m => m.DigitalTwinClient),
  {
    ssr: false,
    loading: () => (
      <div className="flex items-center justify-center h-96"
           style={{ backgroundColor: '#1a2235', border: '1px solid #1e2d3d', borderRadius: '12px' }}>
        <div className="text-center">
          <div className="text-5xl mb-3 animate-pulse">🚗</div>
          <p className="text-sm" style={{ color: '#9ca3af' }}>Loading 3D Engine…</p>
        </div>
      </div>
    ),
  }
);
