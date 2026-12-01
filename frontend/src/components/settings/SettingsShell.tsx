'use client';

import { useState } from 'react';
import { ConnectionSettings } from './ConnectionSettings';
import { VehicleSettings }    from './VehicleSettings';
import { AlertSettings }      from './AlertSettings';
import { ProfileSettings }    from './ProfileSettings';
import { Wifi, Car, Bell, User } from 'lucide-react';

const TABS = [
  { id: 'connection', label: 'OBD Connection', icon: Wifi,  desc: 'Bluetooth, WiFi, COM port'   },
  { id: 'vehicle',    label: 'Vehicle',         icon: Car,   desc: 'Info, model, fuel tank'      },
  { id: 'alerts',     label: 'Alerts',          icon: Bell,  desc: 'Thresholds, polling rate'    },
  { id: 'profile',    label: 'Profile',         icon: User,  desc: 'Account, password'           },
] as const;

type TabId = typeof TABS[number]['id'];

export function SettingsShell() {
  const [tab, setTab] = useState<TabId>('connection');

  return (
    <div className="max-w-5xl mx-auto space-y-6">

      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold" style={{ color: '#f9fafb' }}>Settings</h1>
        <p className="text-sm mt-0.5" style={{ color: '#6b7280' }}>
          Configure your vehicle connection, alerts and account
        </p>
      </div>

      <div className="flex gap-6 flex-col lg:flex-row">

        {/* Sidebar tabs */}
        <aside className="lg:w-56 shrink-0">
          <nav className="space-y-1">
            {TABS.map(t => (
              <button
                key={t.id}
                onClick={() => setTab(t.id)}
                className="w-full flex items-center gap-3 px-3 py-3 rounded-xl text-left transition-all"
                style={tab === t.id ? {
                  backgroundColor: 'rgba(0,212,255,0.08)',
                  border: '1px solid rgba(0,212,255,0.2)',
                } : {
                  backgroundColor: 'transparent',
                  border: '1px solid transparent',
                }}
              >
                <span className="p-1.5 rounded-lg" style={{
                  backgroundColor: tab === t.id ? 'rgba(0,212,255,0.15)' : 'rgba(255,255,255,0.04)',
                }}>
                  <t.icon className="w-4 h-4" style={{ color: tab === t.id ? '#00d4ff' : '#6b7280' }} />
                </span>
                <div className="min-w-0">
                  <p className="text-sm font-medium leading-tight truncate"
                     style={{ color: tab === t.id ? '#00d4ff' : '#d1d5db' }}>
                    {t.label}
                  </p>
                  <p className="text-xs truncate mt-0.5" style={{ color: '#4b5563' }}>{t.desc}</p>
                </div>
              </button>
            ))}
          </nav>
        </aside>

        {/* Content */}
        <div className="flex-1 min-w-0">
          {tab === 'connection' && <ConnectionSettings />}
          {tab === 'vehicle'    && <VehicleSettings />}
          {tab === 'alerts'     && <AlertSettings />}
          {tab === 'profile'    && <ProfileSettings />}
        </div>
      </div>
    </div>
  );
}
