'use client';

import { useEffect, useState } from 'react';

/**
 * Renders children only in the browser.
 * Prevents hydration mismatches for components that:
 * - Use Math.sin/cos (SVG gauge coordinates)
 * - Read localStorage (Zustand stores)
 * - Use Date.now() / random values
 */
export function ClientOnly({
  children,
  fallback = null,
}: {
  children: React.ReactNode;
  fallback?: React.ReactNode;
}) {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  if (!mounted) return <>{fallback}</>;
  return <>{children}</>;
}
