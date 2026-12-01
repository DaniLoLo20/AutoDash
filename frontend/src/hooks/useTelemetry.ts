'use client';

import { useEffect } from 'react';
import { wsService } from '@/services/websocket.service';
import { useAuthStore } from '@/store/auth.store';
import { useTelemetryStore } from '@/store/telemetry.store';

export function useTelemetry(vehicleId: string | null) {
  const { accessToken } = useAuthStore();
  const { current, history, connected, lastUpdatedAt } = useTelemetryStore();

  useEffect(() => {
    if (!accessToken || !vehicleId) return;

    // Connect WebSocket (idempotent)
    wsService.connect(accessToken);
    wsService.subscribeVehicle(vehicleId);

    return () => {
      wsService.unsubscribeVehicle(vehicleId);
    };
  }, [accessToken, vehicleId]);

  return { current, history, connected, lastUpdatedAt };
}
