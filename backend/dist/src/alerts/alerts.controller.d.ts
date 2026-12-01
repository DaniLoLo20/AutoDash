import { AlertsService } from './alerts.service';
export declare class AlertsController {
    private alerts;
    constructor(alerts: AlertsService);
    findAll(id: string, s?: string): import(".prisma/client").Prisma.PrismaPromise<{
        id: string;
        createdAt: Date;
        updatedAt: Date;
        vehicleId: string;
        status: import(".prisma/client").$Enums.AlertStatus;
        severity: import(".prisma/client").$Enums.AlertSeverity;
        title: string;
        message: string;
        triggerKey: string | null;
        triggerValue: number | null;
        threshold: number | null;
        acknowledgedAt: Date | null;
        resolvedAt: Date | null;
    }[]>;
    ack(id: string): import(".prisma/client").Prisma.Prisma__AlertClient<{
        id: string;
        createdAt: Date;
        updatedAt: Date;
        vehicleId: string;
        status: import(".prisma/client").$Enums.AlertStatus;
        severity: import(".prisma/client").$Enums.AlertSeverity;
        title: string;
        message: string;
        triggerKey: string | null;
        triggerValue: number | null;
        threshold: number | null;
        acknowledgedAt: Date | null;
        resolvedAt: Date | null;
    }, never, import("@prisma/client/runtime/library").DefaultArgs>;
    resolve(id: string): import(".prisma/client").Prisma.Prisma__AlertClient<{
        id: string;
        createdAt: Date;
        updatedAt: Date;
        vehicleId: string;
        status: import(".prisma/client").$Enums.AlertStatus;
        severity: import(".prisma/client").$Enums.AlertSeverity;
        title: string;
        message: string;
        triggerKey: string | null;
        triggerValue: number | null;
        threshold: number | null;
        acknowledgedAt: Date | null;
        resolvedAt: Date | null;
    }, never, import("@prisma/client/runtime/library").DefaultArgs>;
}
