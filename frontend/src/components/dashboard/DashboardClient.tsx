'use client';

import { useEffect, useState } from 'react';
import { useTelemetry } from '@/hooks/useTelemetry';
import { useVehicles } from '@/hooks/useVehicles';
import { KpiCard } from './KpiCard';
import { TelemetryCharts } from '../charts/TelemetryCharts';
import { AlertBanner } from '../alerts/AlertBanner';
import { Gauge, Thermometer, Zap, Fuel, Activity, Clock } from 'lucide-react';

export function DashboardClient() {
  const { data: vehicles } = useVehicles();
  const [selectedVehicleId, setSelectedVehicleId] = useState<string | null>(null);

  const { current, history, connected } = useTelemetry(selectedVehicleId);

  // Auto-select first vehicle
  useEffect(() => {
    if (vehicles?.length && !selectedVehicleId) {
      setSelectedVehicleId(vehicles[0].id);
    }
  }, [vehicles, selectedVehicleId]);

  const vehicle = vehicles?.find((v) => v.id === selectedVehicleId);

  return (
    <div className="space-y-6">
      {/* Page header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Dashboard</h1>
          <p className="text-sm text-muted-foreground">
            {vehicle ? `${vehicle.alias} — ${vehicle.make} ${vehicle.model} ${vehicle.year}` : 'Select a vehicle'}
          </p>
        </div>

        {vehicles && vehicles.length > 1 && (
          <select
            value={selectedVehicleId || ''}
            onChange={(e) => setSelectedVehicleId(e.target.value)}
            className="px-3 py-2 rounded-lg bg-surface-card border border-surface-border text-foreground text-sm"
          >
            {vehicles.map((v) => (
              <option key={v.id} value={v.id}>{v.alias}</option>
            ))}
          </select>
        )}
      </div>

      {/* Alert banner */}
      {current?.checkEngine && (
        <AlertBanner severity="critical" message="Check Engine Light is ON. Run diagnostics immediately." />
      )}

      {/* KPI Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
        <KpiCard
          label="Speed"
          value={current?.speed ?? null}
          unit="km/h"
          icon={<Activity className="w-4 h-4" />}
          max={200}
          severity={
            current?.speed != null
              ? current.speed > 180 ? 'critical' : current.speed > 120 ? 'warn' : 'safe'
              : 'safe'
          }
        />
        <KpiCard
          label="RPM"
          value={current?.rpm ?? null}
          unit="rpm"
          icon={<Gauge className="w-4 h-4" />}
          max={8000}
          severity={
            current?.rpm != null
              ? current.rpm > 6500 ? 'critical' : current.rpm > 5000 ? 'warn' : 'safe'
              : 'safe'
          }
        />
        <KpiCard
          label="Engine Temp"
          value={current?.engineTemp ?? null}
          unit="°C"
          icon={<Thermometer className="w-4 h-4" />}
          max={120}
          severity={
            current?.engineTemp != null
              ? current.engineTemp > 110 ? 'critical' : current.engineTemp > 95 ? 'warn' : 'safe'
              : 'safe'
          }
        />
        <KpiCard
          label="Battery"
          value={current?.batteryVoltage ?? null}
          unit="V"
          icon={<Zap className="w-4 h-4" />}
          max={15}
          severity={
            current?.batteryVoltage != null
              ? current.batteryVoltage < 11.8 ? 'critical' : current.batteryVoltage < 12.4 ? 'warn' : 'safe'
              : 'safe'
          }
        />
        <KpiCard
          label="Fuel"
          value={current?.fuelInstant ?? null}
          unit="L/100km"
          icon={<Fuel className="w-4 h-4" />}
          max={25}
          severity="info"
        />
        <KpiCard
          label="Runtime"
          value={current?.runtime != null ? Math.floor(current.runtime / 60) : null}
          unit="min"
          icon={<Clock className="w-4 h-4" />}
          max={null}
          severity="info"
        />
      </div>

      {/* Main content grid */}
      <div className="grid grid-cols-1 xl:grid-cols-5 gap-6">
        {/* 3D Viewer placeholder */}
        <div className="xl:col-span-2 bg-surface-card border border-surface-border rounded-xl overflow-hidden">
          <div className="p-4 border-b border-surface-border">
            <h2 className="font-semibold text-foreground text-sm">Digital Twin</h2>
            <p className="text-xs text-muted-foreground">
              <a href="/dashboard/digital-twin" className="text-brand hover:underline">
                Open full 3D viewer →
              </a>
            </p>
          </div>
          <div className="h-64 flex items-center justify-center bg-gradient-radial from-brand/5 to-transparent">
            <div className="text-center">
              <div className="text-6xl mb-3">🚗</div>
              <p className="text-sm text-muted-foreground">
                {vehicle ? `${vehicle.make} ${vehicle.model}` : 'No vehicle selected'}
              </p>
              <p className="text-xs text-brand mt-1">
                {connected ? '● Live data' : '○ No connection'}
              </p>
            </div>
          </div>
        </div>

        {/* Extended KPIs */}
        <div className="xl:col-span-3 bg-surface-card border border-surface-border rounded-xl p-4">
          <h2 className="font-semibold text-foreground text-sm mb-4">Engine Data</h2>
          <div className="grid grid-cols-2 gap-3">
            {[
              { label: 'Engine Load',      value: current?.engineLoad,       unit: '%' },
              { label: 'Throttle',         value: current?.throttlePosition, unit: '%' },
              { label: 'MAF Flow',         value: current?.mafFlow,          unit: 'g/s' },
              { label: 'Manifold Press',   value: current?.manifoldPressure, unit: 'kPa' },
              { label: 'Intake Temp',      value: current?.intakeTemp,       unit: '°C' },
              { label: 'Avg Fuel',         value: current?.fuelAverage,      unit: 'L/100km' },
            ].map((item) => (
              <div key={item.label} className="p-3 rounded-lg bg-surface border border-surface-border">
                <p className="text-xs text-muted-foreground mb-1">{item.label}</p>
                <p className="text-lg font-mono font-semibold text-foreground">
                  {item.value != null ? item.value.toFixed(1) : '—'}
                  <span className="text-xs font-normal text-muted-foreground ml-1">{item.unit}</span>
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Charts */}
      <div className="bg-surface-card border border-surface-border rounded-xl p-4">
        <TelemetryCharts history={history} />
      </div>
    </div>
  );
}
