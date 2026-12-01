'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard, Car, Activity, Wrench, Map, Settings, Cpu, Gauge,
} from 'lucide-react';
import { cn } from '@/lib/utils';

const NAV_ITEMS = [
  { href: '/dashboard',              label: 'Dashboard',   icon: LayoutDashboard },
  { href: '/dashboard/cockpit',      label: 'Cockpit',     icon: Gauge },
  { href: '/dashboard/digital-twin', label: 'Digital Twin',icon: Cpu },
  { href: '/dashboard/vehicles',     label: 'Vehicles',    icon: Car },
  { href: '/dashboard/diagnostics',  label: 'Diagnostics', icon: Activity },
  { href: '/dashboard/trips',        label: 'Trips',       icon: Map },
  { href: '/dashboard/maintenance',  label: 'Maintenance', icon: Wrench },
  { href: '/dashboard/settings',     label: 'Settings',    icon: Settings },
];

export function DashboardNav() {
  const pathname = usePathname();

  return (
    <nav className="w-16 lg:w-60 h-full bg-surface-card border-r border-surface-border flex flex-col shrink-0 transition-all duration-300">
      {/* Logo */}
      <div className="flex items-center gap-3 px-4 h-16 border-b border-surface-border">
        <div className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0"
             style={{ background: 'linear-gradient(135deg,#00d4ff,#0097b8)' }}>
          <span className="text-black font-black text-sm">A</span>
        </div>
        <span className="hidden lg:block font-bold text-lg"
              style={{ background: 'linear-gradient(135deg,#00d4ff,#0097b8)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
          AutoDash
        </span>
      </div>

      {/* Nav Items */}
      <ul className="flex-1 py-4 space-y-0.5 px-2">
        {NAV_ITEMS.map(({ href, label, icon: Icon }) => {
          const active = pathname === href || (href !== '/dashboard' && pathname.startsWith(href));
          return (
            <li key={href}>
              <Link
                href={href}
                className={cn(
                  'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-150',
                  active
                    ? 'text-white'
                    : 'text-muted-foreground hover:text-foreground hover:bg-surface',
                )}
                style={active ? {
                  backgroundColor: 'rgba(0,212,255,0.08)',
                  border: '1px solid rgba(0,212,255,0.2)',
                  color: '#00d4ff',
                } : {}}
              >
                <Icon className="w-5 h-5 shrink-0" />
                <span className="hidden lg:block">{label}</span>
              </Link>
            </li>
          );
        })}
      </ul>

      {/* Version */}
      <div className="px-4 pb-4 hidden lg:block">
        <p className="text-xs text-muted-foreground">v0.1.0 MVP</p>
      </div>
    </nav>
  );
}
