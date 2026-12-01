import { PrismaService } from '../database/prisma.service';
export declare class AlertsService {
    private prisma;
    constructor(prisma: PrismaService);
    findAll(vehicleId: string, status?: string): import(".prisma/client").Prisma.PrismaPromise<{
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
    acknowledge(id: string): import(".prisma/client").Prisma.Prisma__AlertClient<{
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
