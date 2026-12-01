import {
  WebSocketGateway, WebSocketServer, SubscribeMessage,
  OnGatewayInit, OnGatewayConnection, OnGatewayDisconnect,
  ConnectedSocket, MessageBody,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { Logger } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';

@WebSocketGateway({
  cors: { origin: '*', credentials: true },
  namespace: '/telemetry',
  transports: ['websocket', 'polling'],
})
export class TelemetryGateway
  implements OnGatewayInit, OnGatewayConnection, OnGatewayDisconnect
{
  @WebSocketServer() server: Server;
  private readonly logger = new Logger(TelemetryGateway.name);
  private clients = new Map<string, { userId: string; vehicleIds: string[] }>();

  constructor(private jwt: JwtService) {}

  afterInit() { this.logger.log('WebSocket Gateway initialized'); }

  async handleConnection(client: Socket) {
    try {
      const token = client.handshake.auth?.token
        || client.handshake.headers?.authorization?.split(' ')[1];
      if (!token) { client.disconnect(); return; }
      const payload = this.jwt.verify(token);
      this.clients.set(client.id, { userId: payload.sub, vehicleIds: [] });
      client.join(`user:${payload.sub}`);
      this.logger.log(`Connected: ${client.id} (user: ${payload.sub})`);
    } catch {
      this.logger.warn(`Unauthorized: ${client.id}`);
      client.disconnect();
    }
  }

  handleDisconnect(client: Socket) {
    this.clients.delete(client.id);
    this.logger.log(`Disconnected: ${client.id}`);
  }

  @SubscribeMessage('subscribe:vehicle')
  subscribeVehicle(@ConnectedSocket() client: Socket, @MessageBody() data: { vehicleId: string }) {
    const c = this.clients.get(client.id);
    if (!c) return;
    client.join(`vehicle:${data.vehicleId}`);
    if (!c.vehicleIds.includes(data.vehicleId)) c.vehicleIds.push(data.vehicleId);
    return { event: 'subscribed', vehicleId: data.vehicleId };
  }

  @SubscribeMessage('unsubscribe:vehicle')
  unsubscribeVehicle(@ConnectedSocket() client: Socket, @MessageBody() data: { vehicleId: string }) {
    client.leave(`vehicle:${data.vehicleId}`);
    const c = this.clients.get(client.id);
    if (c) c.vehicleIds = c.vehicleIds.filter((id) => id !== data.vehicleId);
  }

  emitTelemetry(vehicleId: string, data: any) {
    this.server.to(`vehicle:${vehicleId}`).emit('telemetry:update', {
      vehicleId, timestamp: new Date().toISOString(), data,
    });
  }

  emitAlert(vehicleId: string, alert: any) {
    this.server.to(`vehicle:${vehicleId}`).emit('alert:new', alert);
  }

  getConnectedCount() { return this.clients.size; }
}
