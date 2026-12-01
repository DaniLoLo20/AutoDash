'use client';

import { useState, useEffect } from 'react';
import { useVehicles } from '@/hooks/useVehicles';
import { apiClient }   from '@/services/api.client';
import { useTelemetryStore } from '@/store/telemetry.store';
import {
  Card, CardHeader, Field, Input, Select, Toggle,
  SaveButton, StatusBadge, SectionDivider, InfoRow,
} from './ui';
import { RefreshCw } from 'lucide-react';

const CONNECTION_TYPES = [
  { value: 'OBD2_BLUETOOTH', label: '🔵  OBD2 — Bluetooth (ELM327)' },
  { value: 'OBD2_WIFI',      label: '📶  OBD2 — WiFi (ELM327)'      },
  { value: 'OBD2_USB',       label: '🔌  OBD2 — USB / Serial'        },
  { value: 'ESP32_MQTT',     label: '📡  ESP32 via MQTT'             },
  { value: 'GPS_TRACKER',    label: '📍  GPS Tracker'                },
  { value: 'BLE_SENSOR',     label: '🔷  BLE Sensor'                 },
  { value: 'MQTT_GENERIC',   label: '🌐  MQTT Generic Device'        },
  { value: 'CAN_BUS',        label: '🚗  CAN BUS Direct'             },
  { value: 'TELTONIKA',      label: '📟  Teltonika Tracker'          },
  { value: 'SIMULATED',      label: '🤖  Simulated / Mock'           },
];

const BAUD_RATES = [
  { value: '9600',   label: '9600 baud'   },
  { value: '19200',  label: '19200 baud'  },
  { value: '38400',  label: '38400 baud (default ELM327)' },
  { value: '57600',  label: '57600 baud'  },
  { value: '115200', label: '115200 baud' },
];

const POLLING_PRESETS = [
  { value: '200',  label: '200 ms — Ultra fast (racing)' },
  { value: '500',  label: '500 ms — Fast (default)'      },
  { value: '1000', label: '1 s — Normal'                 },
  { value: '2000', label: '2 s — Economy'                },
];

export function ConnectionSettings() {
  const { data: vehicles, refetch } = useVehicles();
  const { connected, vehicleId } = useTelemetryStore();

  const vehicle = vehicles?.[0];
  const config  = vehicle?.configuration as any;

  const [connType,    setConnType]    = useState('OBD2_BLUETOOTH');
  const [address,     setAddress]     = useState('');
  const [port,        setPort]        = useState('');
  const [baudRate,    setBaudRate]    = useState('38400');
  const [pollingMs,   setPollingMs]   = useState('500');
  const [autoReconn,  setAutoReconn]  = useState(true);
  const [loading,     setLoading]     = useState(false);
  const [saved,       setSaved]       = useState(false);
  const [obdStatus,   setObdStatus]   = useState<any>(null);

  useEffect(() => {
    if (!vehicle) return;
    setConnType(vehicle.connectionType || 'OBD2_BLUETOOTH');
    setAddress(vehicle.deviceAddress  || '');
    setPort(vehicle.devicePort ? String(vehicle.devicePort) : '');
    if (config) setPollingMs(String(config.pollingIntervalMs || 500));
  }, [vehicle, config]);

  // Poll OBD service health
  useEffect(() => {
    const fetchObd = async () => {
      try {
        const res = await fetch('http://localhost:3002/health');
        const data = await res.json();
        setObdStatus(data);
      } catch { setObdStatus(null); }
    };
    fetchObd();
    const id = setInterval(fetchObd, 5000);
    return () => clearInterval(id);
  }, []);

  const handleSave = async () => {
    if (!vehicle) return;
    setLoading(true);
    try {
      await Promise.all([
        apiClient.patch(`/vehicles/${vehicle.id}/connection`, {
          connectionType: connType,
          deviceAddress:  address || null,
          devicePort:     port ? parseInt(port) : null,
        }),
        apiClient.patch(`/vehicles/${vehicle.id}/config`, {
          pollingIntervalMs: parseInt(pollingMs),
        }),
      ]);
      await refetch();
      setSaved(true);
      setTimeout(() => setSaved(false), 2500);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const getAddressLabel = () => {
    if (connType === 'OBD2_BLUETOOTH') return 'Bluetooth MAC Address';
    if (connType === 'OBD2_WIFI')      return 'IP Address';
    if (connType === 'OBD2_USB')       return 'COM Port (Windows: COM5 · Linux: /dev/ttyUSB0)';
    if (connType === 'ESP32_MQTT')     return 'MQTT Topic prefix';
    if (connType === 'TELTONIKA')      return 'Device IMEI';
    return 'Device Address';
  };

  const getAddressPlaceholder = () => {
    if (connType === 'OBD2_BLUETOOTH') return 'AA:BB:CC:DD:EE:FF';
    if (connType === 'OBD2_WIFI')      return '192.168.0.10';
    if (connType === 'OBD2_USB')       return 'COM5  or  /dev/ttyUSB0';
    if (connType === 'ESP32_MQTT')     return 'autodash/esp32/sensor01';
    if (connType === 'TELTONIKA')      return '358000000000000';
    return '';
  };

  const isSerial   = ['OBD2_BLUETOOTH', 'OBD2_USB', 'OBD2_WIFI'].includes(connType);
  const needsPort  = ['OBD2_WIFI', 'ESP32_MQTT', 'MQTT_GENERIC'].includes(connType);

  return (
    <div className="space-y-5">

      {/* Live status card */}
      <Card>
        <CardHeader title="Live Connection Status" subtitle="Real-time OBD service state" />
        <div className="space-y-1">
          <InfoRow label="WebSocket (dashboard)"
                   value={connected ? '● Live telemetry active' : '○ Not streaming'} />
          <InfoRow label="OBD Service"
                   value={obdStatus ? `${obdStatus.status} · ${obdStatus.adapter?.adapterType ?? '?'}` : 'Unreachable'} />
          <InfoRow label="Adapter"
                   value={obdStatus?.adapter?.adapterType ?? '—'} />
          <InfoRow label="Vehicle ID in OBD"
                   value={obdStatus?.vehicleId ?? '—'} />
          {obdStatus?.adapter?.lastDataAt && (
            <InfoRow label="Last data"
                     value={new Date(obdStatus.adapter.lastDataAt).toLocaleTimeString()} />
          )}
        </div>

        <div className="flex items-center justify-between mt-4 pt-4" style={{ borderTop: '1px solid #1e2d3d' }}>
          <StatusBadge status={obdStatus?.adapter?.connected ? 'connected' : 'disconnected'} />
          <button
            onClick={() => fetch('http://localhost:3002/health').then(r => r.json()).then(setObdStatus)}
            className="flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-lg transition-colors"
            style={{ backgroundColor: 'rgba(255,255,255,0.04)', border: '1px solid #1e2d3d', color: '#6b7280' }}
          >
            <RefreshCw className="w-3 h-3" /> Refresh
          </button>
        </div>
      </Card>

      {/* How to connect guide */}
      <Card>
        <CardHeader title="Quick Connect Guide" subtitle="Follow these steps to connect your ELM327" />
        <ol className="space-y-3">
          {[
            { n: '1', title: 'Plug in ELM327',   desc: 'Insert into the OBD2 port under your steering wheel. Turn ignition to ON.' },
            { n: '2', title: 'Pair Bluetooth',    desc: 'Windows → Settings → Bluetooth → Add device. PIN is 1234 or 0000.' },
            { n: '3', title: 'Find COM port',     desc: 'Device Manager → Ports (COM & LPT) → note the outgoing Bluetooth port, e.g. COM5.' },
            { n: '4', title: 'Enter below',       desc: 'Select OBD2 Bluetooth, enter MAC or COM port, save and restart OBD service.' },
          ].map(s => (
            <li key={s.n} className="flex gap-3">
              <span className="flex-shrink-0 w-6 h-6 rounded-full text-xs font-bold flex items-center justify-center"
                    style={{ backgroundColor: 'rgba(0,212,255,0.15)', color: '#00d4ff' }}>
                {s.n}
              </span>
              <div>
                <p className="text-sm font-medium" style={{ color: '#d1d5db' }}>{s.title}</p>
                <p className="text-xs mt-0.5" style={{ color: '#6b7280' }}>{s.desc}</p>
              </div>
            </li>
          ))}
        </ol>
      </Card>

      {/* Connection config */}
      <Card>
        <CardHeader title="Connection Settings" subtitle={`Vehicle: ${vehicle?.alias ?? '—'}`} />

        <div className="space-y-5">
          <Field label="Connection Type" required>
            <Select value={connType} onChange={setConnType} options={CONNECTION_TYPES} />
          </Field>

          <Field label={getAddressLabel()}
                 hint={connType === 'OBD2_BLUETOOTH' ? 'Find this in Windows Bluetooth settings → device properties' : undefined}>
            <Input value={address} onChange={setAddress} placeholder={getAddressPlaceholder()} />
          </Field>

          {needsPort && (
            <Field label="Port" hint="Default for WiFi ELM327 is 35000">
              <Input value={port} onChange={setPort} placeholder="35000" type="number" />
            </Field>
          )}

          {isSerial && (
            <Field label="Baud Rate" hint="ELM327 default is 38400. Try 115200 for fast adapters.">
              <Select value={baudRate} onChange={setBaudRate} options={BAUD_RATES} />
            </Field>
          )}

          <SectionDivider label="Polling" />

          <Field label="Telemetry Polling Rate"
                 hint="How often the OBD service reads sensor data. Lower = more data, higher CPU.">
            <Select value={pollingMs} onChange={setPollingMs} options={POLLING_PRESETS} />
          </Field>

          <Toggle
            checked={autoReconn} onChange={setAutoReconn}
            label="Auto-reconnect on disconnect"
            hint="Automatically retry connection every 5 seconds if lost"
          />
        </div>

        <div className="flex items-center justify-between mt-6 pt-5" style={{ borderTop: '1px solid #1e2d3d' }}>
          <p className="text-xs" style={{ color: '#4b5563' }}>
            After saving, restart the OBD service for changes to take effect.
          </p>
          <SaveButton onClick={handleSave} loading={loading} saved={saved} />
        </div>
      </Card>

      {/* Restart hint */}
      <div className="flex items-start gap-3 p-4 rounded-xl"
           style={{ backgroundColor: 'rgba(0,212,255,0.04)', border: '1px solid rgba(0,212,255,0.12)' }}>
        <span className="text-base mt-0.5">💡</span>
        <div>
          <p className="text-sm font-medium" style={{ color: '#d1d5db' }}>Restart OBD Service after changing connection</p>
          <p className="text-xs mt-1" style={{ color: '#6b7280' }}>
            Run in terminal:{' '}
            <code className="px-1.5 py-0.5 rounded text-xs" style={{ backgroundColor: '#0a0e1a', color: '#00d4ff' }}>
              docker compose restart obd-service
            </code>
          </p>
        </div>
      </div>
    </div>
  );
}
