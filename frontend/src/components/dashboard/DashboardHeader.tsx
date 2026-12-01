'use client';

import { Bell, User, LogOut } from 'lucide-react';
import { useAuthStore } from '@/store/auth.store';
import { useTelemetryStore } from '@/store/telemetry.store';
import { useRouter } from 'next/navigation';
import { cn } from '@/lib/utils';

export function DashboardHeader() {
  const { user, logout } = useAuthStore();
  const { connected }   = useTelemetryStore();
  const router          = useRouter();

  async function handleLogout() {
    await logout();
    router.push('/login');
  }

  return (
    <header className="h-16 bg-surface-card border-b border-surface-border flex items-center justify-between px-6 shrink-0">
      <div className="flex items-center gap-3">
        {/* Connection indicator */}
        <div className="flex items-center gap-2">
          <span
            className={cn(
              'w-2 h-2 rounded-full',
              connected ? 'bg-telemetry-safe animate-pulse' : 'bg-telemetry-warn',
            )}
          />
          <span className="text-xs text-muted-foreground">
            {connected ? 'Live' : 'Offline'}
          </span>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <button className="relative p-2 rounded-lg hover:bg-surface transition-colors text-muted-foreground hover:text-foreground">
          <Bell className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-2 pl-3 border-l border-surface-border">
          <div className="w-8 h-8 rounded-full bg-gradient-brand flex items-center justify-center">
            <User className="w-4 h-4 text-black" />
          </div>
          <div className="hidden sm:block">
            <p className="text-sm font-medium text-foreground leading-tight">
              {user?.firstName} {user?.lastName}
            </p>
            <p className="text-xs text-muted-foreground leading-tight">{user?.role}</p>
          </div>
          <button
            onClick={handleLogout}
            className="p-2 ml-1 rounded-lg hover:bg-surface transition-colors text-muted-foreground hover:text-foreground"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </header>
  );
}
