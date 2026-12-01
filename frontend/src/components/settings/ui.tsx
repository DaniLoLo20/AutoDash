'use client';

// ── Shared Settings UI primitives ────────────────────────────

export function Card({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={className} style={{
      backgroundColor: '#111827',
      border: '1px solid #1e2d3d',
      borderRadius: '12px',
      padding: '24px',
    }}>
      {children}
    </div>
  );
}

export function CardHeader({ title, subtitle }: { title: string; subtitle?: string }) {
  return (
    <div className="mb-5" style={{ borderBottom: '1px solid #1e2d3d', paddingBottom: '16px' }}>
      <h2 className="text-base font-semibold" style={{ color: '#f9fafb' }}>{title}</h2>
      {subtitle && <p className="text-xs mt-0.5" style={{ color: '#6b7280' }}>{subtitle}</p>}
    </div>
  );
}

export function Field({
  label, hint, children, required = false,
}: {
  label: string; hint?: string; children: React.ReactNode; required?: boolean;
}) {
  return (
    <div className="space-y-1.5">
      <label className="flex items-center gap-1 text-sm font-medium" style={{ color: '#9ca3af' }}>
        {label}
        {required && <span style={{ color: '#ef4444' }}>*</span>}
      </label>
      {children}
      {hint && <p className="text-xs" style={{ color: '#4b5563' }}>{hint}</p>}
    </div>
  );
}

export function Input({
  value, onChange, placeholder = '', type = 'text', disabled = false, min, max, step,
}: {
  value: string | number;
  onChange: (v: string) => void;
  placeholder?: string;
  type?: string;
  disabled?: boolean;
  min?: number; max?: number; step?: number;
}) {
  return (
    <input
      type={type}
      value={value}
      onChange={e => onChange(e.target.value)}
      placeholder={placeholder}
      disabled={disabled}
      min={min} max={max} step={step}
      className="w-full px-3 py-2.5 rounded-lg text-sm transition-all outline-none"
      style={{
        backgroundColor: disabled ? '#0d1117' : '#0a0e1a',
        border: '1px solid #1e2d3d',
        color: disabled ? '#4b5563' : '#f9fafb',
        cursor: disabled ? 'not-allowed' : 'text',
      }}
      onFocus={e => { if (!disabled) { e.target.style.borderColor = '#00d4ff'; e.target.style.boxShadow = '0 0 0 1px rgba(0,212,255,0.3)'; } }}
      onBlur={e => { e.target.style.borderColor = '#1e2d3d'; e.target.style.boxShadow = 'none'; }}
    />
  );
}

export function Select({
  value, onChange, options, disabled = false,
}: {
  value: string;
  onChange: (v: string) => void;
  options: { value: string; label: string }[];
  disabled?: boolean;
}) {
  return (
    <select
      value={value}
      onChange={e => onChange(e.target.value)}
      disabled={disabled}
      className="w-full px-3 py-2.5 rounded-lg text-sm outline-none"
      style={{
        backgroundColor: '#0a0e1a',
        border: '1px solid #1e2d3d',
        color: '#f9fafb',
        cursor: disabled ? 'not-allowed' : 'pointer',
        appearance: 'none',
      }}
    >
      {options.map(o => (
        <option key={o.value} value={o.value}>{o.label}</option>
      ))}
    </select>
  );
}

export function Toggle({
  checked, onChange, label, hint,
}: {
  checked: boolean; onChange: (v: boolean) => void; label: string; hint?: string;
}) {
  return (
    <div className="flex items-center justify-between py-2">
      <div>
        <p className="text-sm font-medium" style={{ color: '#d1d5db' }}>{label}</p>
        {hint && <p className="text-xs mt-0.5" style={{ color: '#4b5563' }}>{hint}</p>}
      </div>
      <button
        onClick={() => onChange(!checked)}
        className="relative inline-flex h-6 w-11 shrink-0 rounded-full transition-colors duration-200"
        style={{ backgroundColor: checked ? '#00d4ff' : '#1e2d3d' }}
      >
        <span
          className="inline-block h-5 w-5 transform rounded-full transition-transform duration-200"
          style={{
            backgroundColor: '#fff',
            margin: '2px',
            transform: checked ? 'translateX(20px)' : 'translateX(0)',
            boxShadow: '0 1px 4px rgba(0,0,0,0.4)',
          }}
        />
      </button>
    </div>
  );
}

export function RangeSlider({
  value, onChange, min, max, step = 1, label, unit,
  warnAbove, critAbove,
}: {
  value: number; onChange: (v: number) => void;
  min: number; max: number; step?: number;
  label: string; unit: string;
  warnAbove?: number; critAbove?: number;
}) {
  const pct   = ((value - min) / (max - min)) * 100;
  const color = critAbove && value >= critAbove ? '#ef4444'
              : warnAbove && value >= warnAbove ? '#f59e0b'
              : '#00d4ff';

  return (
    <div className="space-y-2">
      <div className="flex justify-between items-baseline">
        <span className="text-sm font-medium" style={{ color: '#9ca3af' }}>{label}</span>
        <span className="font-mono text-sm font-bold" style={{ color }}>
          {value.toLocaleString()} <span style={{ color: '#6b7280', fontWeight: 400 }}>{unit}</span>
        </span>
      </div>
      <div className="relative h-2 rounded-full" style={{ backgroundColor: '#1e2d3d' }}>
        <div className="absolute h-full rounded-full transition-all"
             style={{ width: `${pct}%`, backgroundColor: color, boxShadow: `0 0 6px ${color}60` }} />
        <input
          type="range" min={min} max={max} step={step} value={value}
          onChange={e => onChange(Number(e.target.value))}
          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
          style={{ zIndex: 1 }}
        />
      </div>
      <div className="flex justify-between text-xs" style={{ color: '#374151' }}>
        <span>{min.toLocaleString()}</span>
        <span>{max.toLocaleString()}</span>
      </div>
    </div>
  );
}

export function SaveButton({
  onClick, loading, saved,
}: {
  onClick: () => void; loading: boolean; saved: boolean;
}) {
  return (
    <button
      onClick={onClick}
      disabled={loading}
      className="flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-semibold transition-all"
      style={{
        background: saved ? 'linear-gradient(135deg,#22c55e,#16a34a)' : 'linear-gradient(135deg,#00d4ff,#0097b8)',
        color: '#000',
        opacity: loading ? 0.7 : 1,
        cursor: loading ? 'not-allowed' : 'pointer',
        boxShadow: saved ? '0 0 16px rgba(34,197,94,0.3)' : '0 0 16px rgba(0,212,255,0.25)',
      }}
    >
      {loading ? (
        <>
          <span className="w-3.5 h-3.5 border-2 border-black border-t-transparent rounded-full animate-spin" />
          Saving…
        </>
      ) : saved ? (
        <>✓ Saved</>
      ) : (
        <>Save changes</>
      )}
    </button>
  );
}

export function StatusBadge({ status }: { status: 'connected' | 'disconnected' | 'unknown' }) {
  const cfg = {
    connected:    { color: '#22c55e', bg: 'rgba(34,197,94,0.1)',   border: 'rgba(34,197,94,0.3)',   label: 'Connected'    },
    disconnected: { color: '#ef4444', bg: 'rgba(239,68,68,0.1)',   border: 'rgba(239,68,68,0.3)',   label: 'Disconnected' },
    unknown:      { color: '#6b7280', bg: 'rgba(107,114,128,0.1)', border: 'rgba(107,114,128,0.3)', label: 'Unknown'      },
  }[status];

  return (
    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium"
          style={{ backgroundColor: cfg.bg, border: `1px solid ${cfg.border}`, color: cfg.color }}>
      <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: cfg.color,
            boxShadow: status === 'connected' ? `0 0 6px ${cfg.color}` : 'none',
            animation: status === 'connected' ? 'pulse 2s infinite' : 'none' }} />
      {cfg.label}
    </span>
  );
}

export function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between items-center py-2.5" style={{ borderBottom: '1px solid #111827' }}>
      <span className="text-sm" style={{ color: '#6b7280' }}>{label}</span>
      <span className="text-sm font-mono font-medium" style={{ color: '#d1d5db' }}>{value}</span>
    </div>
  );
}

export function SectionDivider({ label }: { label: string }) {
  return (
    <div className="flex items-center gap-3 my-5">
      <div className="flex-1 h-px" style={{ backgroundColor: '#1e2d3d' }} />
      <span className="text-xs tracking-widest uppercase" style={{ color: '#374151' }}>{label}</span>
      <div className="flex-1 h-px" style={{ backgroundColor: '#1e2d3d' }} />
    </div>
  );
}
