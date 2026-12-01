'use client';

import { cn } from '@/lib/utils';

interface KpiCardProps {
  label:    string;
  value:    number | null;
  unit:     string;
  icon:     React.ReactNode;
  max:      number | null;
  severity: 'safe' | 'warn' | 'critical' | 'info';
}

const SEVERITY_STYLES = {
  safe:     { text: 'text-telemetry-safe',     border: 'border-telemetry-safe/20',     glow: 'shadow-safe'    },
  warn:     { text: 'text-telemetry-warn',     border: 'border-telemetry-warn/20',     glow: 'shadow-warn'    },
  critical: { text: 'text-telemetry-critical', border: 'border-telemetry-critical/20', glow: 'shadow-critical' },
  info:     { text: 'text-brand',              border: 'border-brand/20',              glow: 'shadow-brand-sm' },
};

export function KpiCard({ label, value, unit, icon, max, severity }: KpiCardProps) {
  const style = SEVERITY_STYLES[severity];
  const percent = max != null && value != null ? Math.min(100, (value / max) * 100) : null;

  return (
    <div
      className={cn(
        'relative bg-surface-card border rounded-xl p-4 overflow-hidden transition-all duration-300',
        style.border,
        severity === 'critical' && 'animate-pulse-critical',
      )}
    >
      {/* Background glow */}
      <div
        className={cn(
          'absolute inset-0 opacity-5 rounded-xl',
          severity === 'critical' && 'bg-telemetry-critical',
          severity === 'warn' && 'bg-telemetry-warn',
          severity === 'safe' && 'bg-telemetry-safe',
          severity === 'info' && 'bg-brand',
        )}
      />

      <div className="relative z-10">
        {/* Header */}
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs text-muted-foreground font-medium uppercase tracking-wider">
            {label}
          </span>
          <span className={cn('opacity-70', style.text)}>{icon}</span>
        </div>

        {/* Value */}
        <div className={cn('font-mono font-bold text-2xl leading-none', style.text)}>
          {value != null ? value.toFixed(value < 100 ? 1 : 0) : '—'}
        </div>
        <div className="text-xs text-muted-foreground mt-0.5">{unit}</div>

        {/* Progress bar */}
        {percent != null && (
          <div className="mt-3 h-1 bg-surface rounded-full overflow-hidden">
            <div
              className={cn(
                'h-full rounded-full transition-all duration-500',
                severity === 'critical' ? 'bg-telemetry-critical' :
                severity === 'warn'     ? 'bg-telemetry-warn'     :
                severity === 'safe'     ? 'bg-telemetry-safe'     : 'bg-brand',
              )}
              style={{ width: `${percent}%` }}
            />
          </div>
        )}
      </div>
    </div>
  );
}
