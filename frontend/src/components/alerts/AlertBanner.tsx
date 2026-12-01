'use client';

import { AlertTriangle, X } from 'lucide-react';
import { useState } from 'react';
import { cn } from '@/lib/utils';

interface AlertBannerProps {
  severity: 'warn' | 'critical';
  message:  string;
}

export function AlertBanner({ severity, message }: AlertBannerProps) {
  const [dismissed, setDismissed] = useState(false);
  if (dismissed) return null;

  return (
    <div
      className={cn(
        'flex items-center gap-3 px-4 py-3 rounded-lg border animate-pulse-critical',
        severity === 'critical'
          ? 'bg-telemetry-critical/10 border-telemetry-critical/30 text-telemetry-critical'
          : 'bg-telemetry-warn/10 border-telemetry-warn/30 text-telemetry-warn',
      )}
    >
      <AlertTriangle className="w-5 h-5 shrink-0" />
      <span className="text-sm font-medium flex-1">{message}</span>
      <button onClick={() => setDismissed(true)} className="p-1 rounded hover:opacity-70">
        <X className="w-4 h-4" />
      </button>
    </div>
  );
}
