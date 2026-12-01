'use client';

import { useState, useEffect } from 'react';
import { useVehicles } from '@/hooks/useVehicles';
import { apiClient }   from '@/services/api.client';
import {
  Card, CardHeader, RangeSlider, Toggle, SaveButton, SectionDivider,
} from './ui';

export function AlertSettings() {
  const { data: vehicles, refetch } = useVehicles();
  const vehicle = vehicles?.[0];
  const config  = vehicle?.configuration as any;

  const [maxRpm,     setMaxRpm]     = useState(6500);
  const [maxTemp,    setMaxTemp]    = useState(110);
  const [minBatt,    setMinBatt]    = useState(12.0);
  const [maxSpeed,   setMaxSpeed]   = useState(200);
  const [fuelTank,   setFuelTank]   = useState(50);
  const [polling,    setPolling]    = useState(500);
  const [alerts,     setAlerts]     = useState(true);
  const [maint,      setMaint]      = useState(true);
  const [loading,    setLoading]    = useState(false);
  const [saved,      setSaved]      = useState(false);

  useEffect(() => {
    if (!config) return;
    setMaxRpm(config.maxRpm       ?? 6500);
    setMaxTemp(config.maxEngineTemp ?? 110);
    setMinBatt(config.minBatteryVoltage ?? 12.0);
    setMaxSpeed(config.maxSpeed    ?? 200);
    setFuelTank(config.fuelTankLiters ?? 50);
    setPolling(config.pollingIntervalMs ?? 500);
    setAlerts(config.enableAlerts ?? true);
    setMaint(config.enableMaintenanceReminders ?? true);
  }, [config]);

  const handleSave = async () => {
    if (!vehicle) return;
    setLoading(true);
    try {
      await apiClient.patch(`/vehicles/${vehicle.id}/config`, {
        maxRpm,
        maxEngineTemp:          maxTemp,
        minBatteryVoltage:      minBatt,
        maxSpeed,
        fuelTankLiters:         fuelTank,
        pollingIntervalMs:      polling,
        enableAlerts:           alerts,
        enableMaintenanceReminders: maint,
      });
      await refetch();
      setSaved(true);
      setTimeout(() => setSaved(false), 2500);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-5">
      <Card>
        <CardHeader
          title="Alert Thresholds"
          subtitle="Values above/below these trigger colored alerts and notifications"
        />

        <div className="space-y-6">
          <SectionDivider label="Engine" />

          <RangeSlider
            label="Max RPM" unit="rpm"
            value={maxRpm} onChange={setMaxRpm}
            min={3000} max={10000} step={100}
            warnAbove={5500} critAbove={7000}
          />
          <RangeSlider
            label="Max Engine Temperature" unit="°C"
            value={maxTemp} onChange={setMaxTemp}
            min={90} max={130} step={1}
            warnAbove={100} critAbove={115}
          />

          <SectionDivider label="Electrical" />

          <RangeSlider
            label="Min Battery Voltage" unit="V"
            value={minBatt} onChange={setMinBatt}
            min={9.0} max={14.0} step={0.1}
            critAbove={0}
          />

          <SectionDivider label="Vehicle" />

          <RangeSlider
            label="Max Speed" unit="km/h"
            value={maxSpeed} onChange={setMaxSpeed}
            min={100} max={300} step={10}
            warnAbove={180} critAbove={240}
          />
          <RangeSlider
            label="Fuel Tank Capacity" unit="L"
            value={fuelTank} onChange={setFuelTank}
            min={20} max={120} step={1}
          />

          <SectionDivider label="Polling" />

          <RangeSlider
            label="Polling Interval" unit="ms"
            value={polling} onChange={setPolling}
            min={100} max={5000} step={100}
          />

          <SectionDivider label="Notifications" />

          <div className="space-y-1">
            <Toggle
              checked={alerts} onChange={setAlerts}
              label="Enable alert system"
              hint="Create alerts when thresholds are exceeded"
            />
            <Toggle
              checked={maint} onChange={setMaint}
              label="Maintenance reminders"
              hint="Notify when service intervals are due"
            />
          </div>
        </div>

        <div className="flex items-center justify-between mt-6 pt-5"
             style={{ borderTop: '1px solid #1e2d3d' }}>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: '#f59e0b' }} />
              <span className="text-xs" style={{ color: '#6b7280' }}>Warning</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: '#ef4444' }} />
              <span className="text-xs" style={{ color: '#6b7280' }}>Critical</span>
            </div>
          </div>
          <SaveButton onClick={handleSave} loading={loading} saved={saved} />
        </div>
      </Card>

      {/* Reference card */}
      <Card>
        <CardHeader title="Reference Values" subtitle="Typical safe operating ranges" />
        <div className="space-y-0">
          {[
            { param: 'Engine Temp',   normal: '80–95 °C',   warn: '>100 °C',  crit: '>110 °C' },
            { param: 'RPM (gasoline)',normal: '600–6000',    warn: '>6000',    crit: '>7000'   },
            { param: 'Battery',       normal: '13.5–14.5 V',warn: '<12.4 V',  crit: '<11.8 V' },
            { param: 'Speed',         normal: '0–130 km/h', warn: '>160',     crit: '>200'    },
          ].map(r => (
            <div key={r.param} className="grid grid-cols-4 gap-2 py-2.5 text-xs"
                 style={{ borderBottom: '1px solid #111827' }}>
              <span style={{ color: '#9ca3af' }}>{r.param}</span>
              <span style={{ color: '#22c55e' }}>{r.normal}</span>
              <span style={{ color: '#f59e0b' }}>{r.warn}</span>
              <span style={{ color: '#ef4444' }}>{r.crit}</span>
            </div>
          ))}
          <div className="grid grid-cols-4 gap-2 pt-2 text-xs" style={{ color: '#374151' }}>
            <span />
            <span>Normal</span>
            <span>Warning</span>
            <span>Critical</span>
          </div>
        </div>
      </Card>
    </div>
  );
}
