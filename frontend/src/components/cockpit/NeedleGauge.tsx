'use client';

import { useMemo } from 'react';

interface NeedleGaugeProps {
  value:     number;
  min:       number;
  max:       number;
  size:      number;
  label:     string;
  unit:      string;
  color:     string;
  warnAt?:   number;
  critAt?:   number;
  ticks?:    number;
  redZone?:  number;   // value above which the arc turns red
}

export function NeedleGauge({
  value, min, max, size, label, unit, color,
  warnAt, critAt, ticks = 9, redZone,
}: NeedleGaugeProps) {
  const cx        = size / 2;
  const cy        = size / 2;
  const r         = size * 0.42;
  const startDeg  = 225;
  const sweepDeg  = 270;
  const toRad     = (d: number) => (d - 90) * (Math.PI / 180);
  const pct       = Math.min(1, Math.max(0, (value - min) / (max - min)));
  const needleDeg = startDeg + sweepDeg * pct;

  // Current color based on value
  const activeColor = critAt && value >= critAt ? '#ef4444'
    : warnAt && value >= warnAt ? '#f59e0b'
    : color;

  // Tick marks
  const tickMarks = useMemo(() => {
    const marks = [];
    for (let i = 0; i <= ticks; i++) {
      const frac  = i / ticks;
      const deg   = startDeg + sweepDeg * frac;
      const rad   = toRad(deg);
      const outer = r;
      const inner = r * 0.84;
      const textR = r * 0.72;
      const val   = min + (max - min) * frac;
      marks.push({
        x1: cx + outer * Math.cos(rad),
        y1: cy + outer * Math.sin(rad),
        x2: cx + inner * Math.cos(rad),
        y2: cy + inner * Math.sin(rad),
        tx: cx + textR * Math.cos(rad),
        ty: cy + textR * Math.sin(rad),
        val: Math.round(val),
        inRedZone: redZone != null && val >= redZone,
      });
    }
    return marks;
  }, [min, max, ticks, r, cx, cy, redZone]);

  // Needle path
  const nRad   = toRad(needleDeg);
  const nTip   = { x: cx + r * 0.78 * Math.cos(nRad), y: cy + r * 0.78 * Math.sin(nRad) };
  const nBack  = { x: cx - r * 0.15 * Math.cos(nRad), y: cy - r * 0.15 * Math.sin(nRad) };
  const perpX  = -Math.sin(nRad) * 4;
  const perpY  =  Math.cos(nRad) * 4;

  // Arc segments
  const arcPath = (fromFrac: number, toFrac: number) => {
    const fd = startDeg + sweepDeg * fromFrac;
    const td = startDeg + sweepDeg * toFrac;
    const sx = cx + r * Math.cos(toRad(fd));
    const sy = cy + r * Math.sin(toRad(fd));
    const ex = cx + r * Math.cos(toRad(td));
    const ey = cy + r * Math.sin(toRad(td));
    return `M ${sx} ${sy} A ${r} ${r} 0 ${(toFrac - fromFrac) > 0.5 ? 1 : 0} 1 ${ex} ${ey}`;
  };

  const redStart = redZone != null ? (redZone - min) / (max - min) : 1;

  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} style={{ overflow: 'visible' }}>
      {/* Glow filter */}
      <defs>
        <filter id={`needle-glow-${label}`} x="-80%" y="-80%" width="260%" height="260%">
          <feGaussianBlur stdDeviation="4" result="blur" />
          <feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge>
        </filter>
        <radialGradient id={`dial-bg-${label}`} cx="50%" cy="50%" r="50%">
          <stop offset="0%"   stopColor="#111827" />
          <stop offset="100%" stopColor="#0a0e1a" />
        </radialGradient>
      </defs>

      {/* Dial background */}
      <circle cx={cx} cy={cy} r={r + 10} fill={`url(#dial-bg-${label})`} />
      <circle cx={cx} cy={cy} r={r + 10} fill="none" stroke="#1e2d3d" strokeWidth="1.5" />

      {/* Track arc */}
      <path d={arcPath(0, 1)} fill="none" stroke="#1e2d3d" strokeWidth={size * 0.025} strokeLinecap="round" />

      {/* Normal arc */}
      <path d={arcPath(0, Math.min(pct, redStart))} fill="none" stroke={activeColor}
            strokeWidth={size * 0.025} strokeLinecap="round"
            filter={`url(#needle-glow-${label})`} />

      {/* Red zone arc */}
      {redZone != null && (
        <path d={arcPath(redStart, 1)} fill="none" stroke="rgba(239,68,68,0.25)"
              strokeWidth={size * 0.025} strokeLinecap="round" />
      )}
      {redZone != null && pct > redStart && (
        <path d={arcPath(redStart, pct)} fill="none" stroke="#ef4444"
              strokeWidth={size * 0.025} strokeLinecap="round"
              filter={`url(#needle-glow-${label})`} />
      )}

      {/* Tick marks */}
      {tickMarks.map((t, i) => (
        <g key={i}>
          <line x1={t.x1} y1={t.y1} x2={t.x2} y2={t.y2}
                stroke={t.inRedZone ? 'rgba(239,68,68,0.5)' : '#374151'}
                strokeWidth={i % 2 === 0 ? 2 : 1} strokeLinecap="round" />
          {i % 2 === 0 && (
            <text x={t.tx} y={t.ty} textAnchor="middle" dominantBaseline="middle"
                  fontSize={size * 0.065} fill={t.inRedZone ? 'rgba(239,68,68,0.6)' : '#6b7280'}>
              {t.val}
            </text>
          )}
        </g>
      ))}

      {/* Needle */}
      <polygon
        points={`${nTip.x},${nTip.y} ${nBack.x + perpX},${nBack.y + perpY} ${nBack.x - perpX},${nBack.y - perpY}`}
        fill={activeColor}
        filter={`url(#needle-glow-${label})`}
        style={{ transition: 'all 0.25s ease-out' }}
      />
      {/* Center hub */}
      <circle cx={cx} cy={cy} r={size * 0.06} fill="#1e2d3d" stroke={activeColor} strokeWidth="2" />
      <circle cx={cx} cy={cy} r={size * 0.03} fill={activeColor} />

      {/* Value readout */}
      <text x={cx} y={cy + r * 0.35} textAnchor="middle" fontSize={size * 0.18}
            fontWeight="700" fontFamily="ui-monospace, monospace" fill="#f9fafb">
        {Math.round(value)}
      </text>
      <text x={cx} y={cy + r * 0.52} textAnchor="middle" fontSize={size * 0.075}
            fill="#6b7280" fontFamily="ui-sans-serif, system-ui">
        {unit}
      </text>

      {/* Label */}
      <text x={cx} y={size - size * 0.09} textAnchor="middle" fontSize={size * 0.07}
            fill="#6b7280" letterSpacing="2" fontFamily="ui-sans-serif, system-ui">
        {label.toUpperCase()}
      </text>
    </svg>
  );
}
