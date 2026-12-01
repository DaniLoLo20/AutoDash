import { OnModuleInit, OnModuleDestroy } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { TelemetryGateway } from '../websockets/telemetry.gateway';
import { PrismaService } from '../database/prisma.service';
export declare class MqttService implements OnModuleInit, OnModuleDestroy {
    private cfg;
    private gateway;
    private prisma;
    private client;
    private readonly logger;
    constructor(cfg: ConfigService, gateway: TelemetryGateway, prisma: PrismaService);
    onModuleInit(): void;
    onModuleDestroy(): void;
    private connect;
    private subscribe;
    private handleMessage;
    private onTelemetry;
    private onDiagnostics;
    private onStatus;
    private checkThresholds;
    publish(topic: string, message: string): void;
}
