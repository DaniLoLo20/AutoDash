'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { NeedleGauge }  from './NeedleGauge';
import { useTelemetry } from '@/hooks/useTelemetry';
import { useVehicles }  from '@/hooks/useVehicles';

// ── Small digital readout pill ────────────────────────────────
function DigitalPill({
  label, value, unit, color = '#00d4ff', warn = false, crit = false,
}: { label: string; value: string | null; unit: string; color?: string; warn?: boolean; crit?: boolean }) {
  const c = crit ? '#ef4444' : warn ? '#f59e0b' : color;
  return (
    <div className="flex flex-col items-center px-4 py-2.5 rounded-xl"
         style={{ backgroundColor: 'rgba(255,255,255,0.03)', border: `1px solid ${crit ? 'rgba(239,68,68,0.3)' : warn ? 'rgba(245,158,11,0.25)' : 'rgba(0,212,255,0.12)'}`,
                  boxShadow: crit ? '0 0 12px rgba(239,68,68,0.15)' : warn ? '0 0 12px rgba(245,158,11,0.1)' : 'none' }}>
      <span className="text-xs tracking-widest uppercase mb-0.5" style={{ color: '#4b5563', fontSize: '9px' }}>{label}</span>
      <span className="font-mono font-bold text-base leading-tight" style={{ color: c }}>
        {value ?? '—'}
        {value && <span className="text-xs font-normal ml-0.5" style={{ color: '#6b7280' }}>{unit}</span>}
      </span>
    </div>
  );
}

// ── Fuel bar ─────────────────────────────────────────────────
function FuelBar({ level }: { level: number | null }) {
  const pct = level ?? 0;
  const color = pct < 15 ? '#ef4444' : pct < 30 ? '#f59e0b' : '#22c55e';
  return (
    <div className="flex flex-col gap-1.5 px-1">
      <div className="flex justify-between items-center">
        <span className="text-xs tracking-widest uppercase" style={{ color: '#4b5563', fontSize: '9px' }}>FUEL</span>
        <span className="font-mono text-xs font-bold" style={{ color }}>{level != null ? `${Math.round(level)}%` : '—'}</span>
      </div>
      <div className="h-1.5 rounded-full overflow-hidden" style={{ backgroundColor: '#1e2d3d' }}>
        <div className="h-full rounded-full transition-all duration-700" style={{ width: `${pct}%`, backgroundColor: color, boxShadow: `0 0 6px ${color}` }} />
      </div>
    </div>
  );
}

// ── Trip computer mini readout ────────────────────────────────
function TripRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between items-baseline py-1" style={{ borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
      <span className="text-xs" style={{ color: '#6b7280' }}>{label}</span>
      <span className="font-mono text-sm font-semibold" style={{ color: '#d1d5db' }}>{value}</span>
    </div>
  );
}

function formatRuntime(secs: number | null): string {
  if (secs == null) return '—';
  const h = Math.floor(secs / 3600);
  const m = Math.floor((secs % 3600) / 60);
  const s = secs % 60;
  if (h > 0) return `${h}h ${m.toString().padStart(2, '0')}m`;
  return `${m.toString().padStart(2, '0')}m ${s.toString().padStart(2, '0')}s`;
}

// ── Main Cockpit Display ──────────────────────────────────────
export function CockpitDisplay() {
  const { data: vehicles } = useVehicles();
  const [vehicleId, setVehicleId] = useState<string | null>(null);
  const [fullscreen, setFullscreen] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [gaugeSize, setGaugeSize] = useState(220);

  useEffect(() => {
    if (vehicles?.length && !vehicleId) setVehicleId(vehicles[0].id);
  }, [vehicles, vehicleId]);

  const { current: t, connected } = useTelemetry(vehicleId);
  const vehicle = vehicles?.find(v => v.id === vehicleId);

  // Responsive gauge sizing
  useEffect(() => {
    const update = () => {
      const w = window.innerWidth;
      setGaugeSize(w < 640 ? 150 : w < 1024 ? 185 : 230);
    };
    update();
    window.addEventListener('resize', update);
    return () => window.removeEventListener('resize', update);
  }, []);

  const toggleFullscreen = useCallback(() => {
    if (!document.fullscreenElement) {
      containerRef.current?.requestFullscreen();
    } else {
      document.exitFullscreen();
    }
  }, []);

  useEffect(() => {
    const h = () => setFullscreen(!!document.fullscreenElement);
    document.addEventListener('fullscreenchange', h);
    return () => document.removeEventListener('fullscreenchange', h);
  }, []);

  const rpm       = t?.rpm       ?? 0;
  const speed     = t?.speed     ?? 0;
  const engTemp   = t?.engineTemp ?? 0;
  const battery   = t?.batteryVoltage ?? 0;

  return (
    <div ref={containerRef as any}
         className="relative select-none"
         style={{
           background: fullscreen
             ? 'radial-gradient(ellipse at 50% 20%, #0d1829 0%, #060c14 100%)'
             : 'transparent',
           padding: fullscreen ? '2rem' : '0',
           minHeight: fullscreen ? '100vh' : 'auto',
         }}>

      {/* ── Top status bar ── */}
      <div className="flex items-center justify-between mb-5">
        <div className="flex items-center gap-3">
          {/* Brand logo pill */}
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-full"
               style={{ backgroundColor: 'rgba(0,212,255,0.08)', border: '1px solid rgba(0,212,255,0.2)' }}>
            <div className="w-5 h-5 rounded flex items-center justify-center text-xs font-black"
                 style={{ background: 'linear-gradient(135deg,#00d4ff,#0097b8)', color: '#000' }}>A</div>
            <span className="text-xs font-semibold tracking-wider" style={{ color: '#00d4ff' }}>AUTODASH</span>
          </div>
          <div>
            <p className="text-sm font-semibold" style={{ color: '#d1d5db' }}>
              {vehicle ? `${vehicle.make} ${vehicle.model}` : 'Vehicle'}
            </p>
            <p className="text-xs" style={{ color: '#4b5563' }}>{vehicle?.year}</p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {/* Check engine */}
          {t?.checkEngine && (
            <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full animate-pulse"
                 style={{ backgroundColor: 'rgba(239,68,68,0.15)', border: '1px solid rgba(239,68,68,0.4)' }}>
              <span className="text-xs font-bold" style={{ color: '#ef4444' }}>⚠ CHECK ENGINE</span>
            </div>
          )}
          {/* Connection */}
          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full"
               style={{ backgroundColor: 'rgba(255,255,255,0.03)', border: '1px solid #1e2d3d' }}>
            <span className="w-1.5 h-1.5 rounded-full"
                  style={{ backgroundColor: connected ? '#22c55e' : '#6b7280',
                           boxShadow: connected ? '0 0 6px #22c55e' : 'none' }} />
            <span className="text-xs" style={{ color: connected ? '#22c55e' : '#6b7280' }}>
              {connected ? 'LIVE' : 'OFFLINE'}
            </span>
          </div>
          {/* Fullscreen */}
          <button onClick={toggleFullscreen}
                  className="p-1.5 rounded-lg transition-colors"
                  style={{ backgroundColor: 'rgba(255,255,255,0.03)', border: '1px solid #1e2d3d', color: '#6b7280' }}
                  title="Toggle fullscreen">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              {fullscreen
                ? <><polyline points="8 3 3 3 3 8"/><polyline points="21 8 21 3 16 3"/><polyline points="3 16 3 21 8 21"/><polyline points="16 21 21 21 21 16"/></>
                : <><path d="M8 3H5a2 2 0 0 0-2 2v3m18 0V5a2 2 0 0 0-2-2h-3m0 18h3a2 2 0 0 0 2-2v-3M3 16v3a2 2 0 0 0 2 2h3"/></>}
            </svg>
          </button>
        </div>
      </div>

      {/* ── Main gauge cluster ── */}
      <div className="relative rounded-2xl overflow-hidden p-6"
           style={{ background: 'linear-gradient(145deg, rgba(16,24,40,0.95) 0%, rgba(10,14,26,0.98) 100%)',
                    border: '1px solid rgba(255,255,255,0.06)',
                    boxShadow: '0 0 60px rgba(0,0,0,0.6), inset 0 1px 0 rgba(255,255,255,0.05)' }}>

        {/* Reflective top highlight */}
        <div className="absolute inset-x-0 top-0 h-px"
             style={{ background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.08), transparent)' }} />

        <div className="flex flex-col lg:flex-row items-center gap-6">

          {/* ─ Left cluster: RPM + Temp ─ */}
          <div className="flex flex-col items-center gap-4">
            <div style={{ filter: `drop-shadow(0 0 ${rpm > 5000 ? 20 : 8}px rgba(${rpm > 6000 ? '239,68,68' : rpm > 4500 ? '249,115,22' : '0,212,255'},${rpm > 5000 ? 0.5 : 0.25}))`,
                          transition: 'filter 0.4s ease' }}>
              <NeedleGauge
                value={rpm} min={0} max={8000} size={gaugeSize}
                label="RPM" unit="×1000"
                color="#00d4ff" warnAt={5500} critAt={6500} ticks={8} redZone={6500}
              />
            </div>
            <NeedleGauge
              value={engTemp} min={30} max={130} size={gaugeSize * 0.6}
              label="Engine Temp" unit="°C"
              color="#f59e0b" warnAt={100} critAt={112} ticks={5} redZone={110}
            />
          </div>

          {/* ─ Center: Speed odometer ─ */}
          <div className="flex-1 flex flex-col items-center gap-5">

            {/* Big speed dial */}
            <div className="relative" style={{
              filter: `drop-shadow(0 0 ${speed > 120 ? 24 : 10}px rgba(0,212,255,${speed > 80 ? 0.4 : 0.2}))`,
              transition: 'filter 0.5s ease'
            }}>
              <NeedleGauge
                value={speed} min={0} max={260} size={Math.round(gaugeSize * 1.35)}
                label="Speed" unit="km/h"
                color="#00d4ff" warnAt={180} critAt={220} ticks={13} redZone={220}
              />
              {/* Center info overlay */}
              <div className="absolute inset-0 flex flex-col items-center justify-end pb-10 pointer-events-none">
                <div className="text-xs tracking-widest uppercase mb-0.5" style={{ color: '#374151', fontSize: '8px', letterSpacing: '3px' }}>
                  {vehicle?.make?.toUpperCase() ?? 'AUTODASH'}
                </div>
              </div>
            </div>

            {/* Digital row under speed */}
            <div className="grid grid-cols-3 gap-2 w-full max-w-xs">
              <DigitalPill label="Throttle" value={t?.throttlePosition?.toFixed(0) ?? null} unit="%" color="#00d4ff" />
              <DigitalPill label="Fuel" value={t?.fuelInstant?.toFixed(1) ?? null} unit="L/100" color="#a78bfa" />
              <DigitalPill label="Load" value={t?.engineLoad?.toFixed(0) ?? null} unit="%" color="#00d4ff" />
            </div>
          </div>

          {/* ─ Right cluster: Battery + Trip ─ */}
          <div className="flex flex-col items-center gap-4">
            <NeedleGauge
              value={battery} min={9} max={16} size={gaugeSize * 0.6}
              label="Battery" unit="V"
              color="#22c55e" warnAt={12.2} critAt={11.5} ticks={7}
            />

            {/* MAF + MAP pills */}
            <div className="flex flex-col gap-2 w-full">
              <DigitalPill label="MAF" value={t?.mafFlow?.toFixed(1) ?? null} unit="g/s" color="#c084fc"
                           warn={(t?.mafFlow ?? 0) > 20} />
              <DigitalPill label="MAP" value={t?.manifoldPressure?.toFixed(0) ?? null} unit="kPa" color="#38bdf8" />
              <DigitalPill label="Intake" value={t?.intakeTemp?.toFixed(0) ?? null} unit="°C"
                           warn={(t?.intakeTemp ?? 0) > 40} color="#fb923c" />
            </div>
          </div>
        </div>

        {/* ─ Bottom strip: trip computer ─ */}
        <div className="mt-5 pt-4" style={{ borderTop: '1px solid rgba(255,255,255,0.05)' }}>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-x-8 gap-y-0">
            <TripRow label="Runtime"      value={formatRuntime(t?.runtime ?? null)} />
            <TripRow label="Avg Fuel"     value={t?.fuelAverage != null ? `${t.fuelAverage.toFixed(1)} L/100` : '—'} />
            <TripRow label="DTC Count"    value={String(t?.dtcCount ?? 0)} />
            <TripRow label="Check Engine" value={t?.checkEngine ? '⚠ ACTIVE' : 'OK'} />
          </div>
        </div>

        {/* Fuel level bar */}
        <div className="mt-3">
          <FuelBar level={t?.fuelLevel ?? null} />
        </div>
      </div>
    </div>
  );
}
