import { OnGatewayInit, OnGatewayConnection, OnGatewayDisconnect } from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { JwtService } from '@nestjs/jwt';
export declare class TelemetryGateway implements OnGatewayInit, OnGatewayConnection, OnGatewayDisconnect {
    private jwt;
    server: Server;
    private readonly logger;
    private clients;
    constructor(jwt: JwtService);
    afterInit(): void;
    handleConnection(client: Socket): Promise<void>;
    handleDisconnect(client: Socket): void;
    subscribeVehicle(client: Socket, data: {
        vehicleId: string;
    }): {
        event: string;
        vehicleId: string;
    };
    unsubscribeVehicle(client: Socket, data: {
        vehicleId: string;
    }): void;
    emitTelemetry(vehicleId: string, data: any): void;
    emitAlert(vehicleId: string, alert: any): void;
    getConnectedCount(): number;
}
