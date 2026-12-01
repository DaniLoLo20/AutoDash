'use client';

interface GaugeArcProps {
  value:    number;   // current value
  min:      number;
  max:      number;
  size:     number;   // diameter in px
  stroke:   number;   // arc stroke width
  color:    string;   // active arc color
  bg?:      string;   // track color
  glow?:    boolean;
}

export function GaugeArc({ value, min, max, size, stroke, color, bg = '#1e2d3d', glow = false }: GaugeArcProps) {
  const r      = (size - stroke) / 2;
  const cx     = size / 2;
  const cy     = size / 2;
  const pct    = Math.min(1, Math.max(0, (value - min) / (max - min)));

  // Arc from 220° to 320° (240° sweep) — classic gauge shape
  const startDeg = 220;
  const sweepDeg = 260;
  const endDeg   = startDeg + sweepDeg * pct;

  const toRad = (d: number) => (d - 90) * (Math.PI / 180);

  const arcPath = (from: number, to: number) => {
    const sx = cx + r * Math.cos(toRad(from));
    const sy = cy + r * Math.sin(toRad(from));
    const ex = cx + r * Math.cos(toRad(to));
    const ey = cy + r * Math.sin(toRad(to));
    const large = (to - from) > 180 ? 1 : 0;
    return `M ${sx} ${sy} A ${r} ${r} 0 ${large} 1 ${ex} ${ey}`;
  };

  const totalArcEnd = startDeg + sweepDeg;
  const id = `glow-${color.replace('#', '')}`;

  return (
    <svg width={size} height={size} style={{ overflow: 'visible' }}>
      {glow && (
        <defs>
          <filter id={id} x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="3" result="blur" />
            <feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge>
          </filter>
        </defs>
      )}
      {/* Track */}
      <path d={arcPath(startDeg, totalArcEnd)} fill="none" stroke={bg} strokeWidth={stroke} strokeLinecap="round" />
      {/* Active arc */}
      {pct > 0 && (
        <path
          d={arcPath(startDeg, endDeg)}
          fill="none"
          stroke={color}
          strokeWidth={stroke}
          strokeLinecap="round"
          filter={glow ? `url(#${id})` : undefined}
          style={{ transition: 'stroke-dasharray 0.3s ease' }}
        />
      )}
    </svg>
  );
}
