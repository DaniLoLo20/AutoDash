'use client';

import { useState } from 'react';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, Legend,
} from 'recharts';
import { TelemetryData } from '@/store/telemetry.store';

interface HistoryEntry extends Partial<TelemetryData> {
  timestamp: string;
}

interface Props {
  history: HistoryEntry[];
}

const CHARTS = [
  {
    id:     'engine',
    label:  'RPM & Speed',
    series: [
      { key: 'rpm',   name: 'RPM',       color: '#00d4ff', yAxisId: 'rpm'   },
      { key: 'speed', name: 'Speed km/h', color: '#22c55e', yAxisId: 'speed' },
    ],
  },
  {
    id:     'thermal',
    label:  'Temperature',
    series: [
      { key: 'engineTemp', name: 'Engine °C',  color: '#ef4444', yAxisId: 'temp' },
      { key: 'intakeTemp', name: 'Intake °C',  color: '#f59e0b', yAxisId: 'temp' },
    ],
  },
  {
    id:     'fuel',
    label:  'Fuel & Load',
    series: [
      { key: 'fuelInstant', name: 'Fuel L/100km', color: '#a855f7', yAxisId: 'fuel' },
      { key: 'engineLoad',  name: 'Load %',        color: '#06b6d4', yAxisId: 'load' },
    ],
  },
  {
    id:     'electrical',
    label:  'Battery',
    series: [
      { key: 'batteryVoltage', name: 'Voltage V', color: '#eab308', yAxisId: 'volt' },
    ],
  },
];

export function TelemetryCharts({ history }: Props) {
  const [activeChart, setActiveChart] = useState('engine');

  const chart = CHARTS.find((c) => c.id === activeChart)!;

  // Format timestamps for display
  const data = history.map((h) => ({
    ...h,
    time: new Date(h.timestamp).toLocaleTimeString('en', { hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit' }),
  }));

  // Show last 120 points for readability
  const displayData = data.slice(-120);

  return (
    <div>
      {/* Tabs */}
      <div className="flex items-center gap-1 mb-5">
        <span className="text-sm font-semibold text-foreground mr-3">Telemetry Charts</span>
        {CHARTS.map((c) => (
          <button
            key={c.id}
            onClick={() => setActiveChart(c.id)}
            className={`px-3 py-1.5 text-xs rounded-lg transition-colors ${
              activeChart === c.id
                ? 'bg-brand/20 text-brand border border-brand/30'
                : 'text-muted-foreground hover:text-foreground hover:bg-surface'
            }`}
          >
            {c.label}
          </button>
        ))}
      </div>

      {/* Chart */}
      {displayData.length === 0 ? (
        <div className="h-48 flex items-center justify-center text-sm text-muted-foreground">
          Waiting for telemetry data…
        </div>
      ) : (
        <ResponsiveContainer width="100%" height={200}>
          <LineChart data={displayData} margin={{ top: 5, right: 10, left: 0, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
            <XAxis
              dataKey="time"
              tick={{ fill: '#6b7280', fontSize: 10 }}
              tickLine={false}
              axisLine={{ stroke: 'rgba(255,255,255,0.05)' }}
              interval="preserveStartEnd"
            />
            {chart.series.map((s) => (
              <YAxis
                key={s.yAxisId}
                yAxisId={s.yAxisId}
                tick={{ fill: '#6b7280', fontSize: 10 }}
                tickLine={false}
                axisLine={false}
                width={40}
              />
            ))}
            <Tooltip
              contentStyle={{
                backgroundColor: '#1a2235',
                border: '1px solid #1e2d3d',
                borderRadius: '8px',
                fontSize: '12px',
              }}
              labelStyle={{ color: '#9ca3af' }}
            />
            <Legend
              wrapperStyle={{ fontSize: '11px', color: '#9ca3af' }}
            />
            {chart.series.map((s) => (
              <Line
                key={s.key}
                type="monotone"
                dataKey={s.key}
                name={s.name}
                stroke={s.color}
                strokeWidth={1.5}
                dot={false}
                isAnimationActive={false}
                yAxisId={s.yAxisId}
              />
            ))}
          </LineChart>
        </ResponsiveContainer>
      )}
    </div>
  );
}
