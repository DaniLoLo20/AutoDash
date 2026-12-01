import { PrismaService } from '../database/prisma.service';
export declare class VehicleConfigController {
    private prisma;
    constructor(prisma: PrismaService);
    getConfig(id: string, user: any): Promise<{
        id: string;
        createdAt: Date;
        updatedAt: Date;
        vehicleId: string;
        maxRpm: number;
        maxEngineTemp: number;
        minBatteryVoltage: number;
        maxSpeed: number;
        enabledPids: string[];
        pollingIntervalMs: number;
        fuelTankLiters: number;
        enableAlerts: boolean;
        enableMaintenanceReminders: boolean;
    }>;
    updateConfig(id: string, user: any, body: any): Promise<{
        id: string;
        createdAt: Date;
        updatedAt: Date;
        vehicleId: string;
        maxRpm: number;
        maxEngineTemp: number;
        minBatteryVoltage: number;
        maxSpeed: number;
        enabledPids: string[];
        pollingIntervalMs: number;
        fuelTankLiters: number;
        enableAlerts: boolean;
        enableMaintenanceReminders: boolean;
    }>;
    updateConnection(id: string, user: any, body: {
        connectionType?: string;
        deviceAddress?: string;
        devicePort?: number;
        alias?: string;
    }): Promise<{
        configuration: {
            id: string;
            createdAt: Date;
            updatedAt: Date;
            vehicleId: string;
            maxRpm: number;
            maxEngineTemp: number;
            minBatteryVoltage: number;
            maxSpeed: number;
            enabledPids: string[];
            pollingIntervalMs: number;
            fuelTankLiters: number;
            enableAlerts: boolean;
            enableMaintenanceReminders: boolean;
        };
    } & {
        id: string;
        isActive: boolean;
        createdAt: Date;
        updatedAt: Date;
        vin: string | null;
        userId: string;
        alias: string;
        make: string;
        model: string;
        year: number;
        licensePlate: string | null;
        color: string | null;
        engineSize: number | null;
        engineCode: string | null;
        fuelType: import(".prisma/client").$Enums.FuelType;
        transmission: string | null;
        drivetrain: string | null;
        model3dType: string;
        model3dId: string | null;
        connectionType: import(".prisma/client").$Enums.ConnectionType;
        deviceAddress: string | null;
        devicePort: number | null;
        isConnected: boolean;
        lastSeenAt: Date | null;
        odometerKm: number;
    }>;
}
