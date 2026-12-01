import { io, Socket } from 'socket.io-client';
import { useTelemetryStore } from '@/store/telemetry.store';

class WebSocketService {
  private socket: Socket | null = null;
  private vehicleId: string | null = null;

  connect(token: string) {
    if (this.socket?.connected) return;

    const wsUrl = process.env.NEXT_PUBLIC_WS_URL || 'ws://localhost:3001';

    this.socket = io(`${wsUrl}/telemetry`, {
      auth: { token },
      transports: ['websocket', 'polling'],
      reconnectionAttempts: 10,
      reconnectionDelay:    2000,
    });

    this.socket.on('connect', () => {
      console.log('[WS] Connected');
      useTelemetryStore.getState().setConnected(true);
      if (this.vehicleId) this.subscribeVehicle(this.vehicleId);
    });

    this.socket.on('disconnect', () => {
      console.warn('[WS] Disconnected');
      useTelemetryStore.getState().setConnected(false);
    });

    this.socket.on('telemetry:update', (payload: { vehicleId: string; timestamp: string; data: any }) => {
      useTelemetryStore.getState().update(payload.data, payload.timestamp);
    });

    this.socket.on('alert:new', (alert: any) => {
      console.warn('[WS] Alert:', alert.title);
    });
  }

  subscribeVehicle(vehicleId: string) {
    this.vehicleId = vehicleId;
    this.socket?.emit('subscribe:vehicle', { vehicleId });
  }

  unsubscribeVehicle(vehicleId: string) {
    this.socket?.emit('unsubscribe:vehicle', { vehicleId });
    this.vehicleId = null;
  }

  disconnect() {
    this.socket?.disconnect();
    this.socket = null;
  }

  isConnected() { return this.socket?.connected ?? false; }
}

export const wsService = new WebSocketService();
