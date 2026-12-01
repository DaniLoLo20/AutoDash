import { PrismaService } from '../database/prisma.service';
export declare class DiagnosticsService {
    private prisma;
    constructor(prisma: PrismaService);
    findAll(vehicleId: string): import(".prisma/client").Prisma.PrismaPromise<{
        id: string;
        description: string;
        createdAt: Date;
        updatedAt: Date;
        lastSeenAt: Date;
        vehicleId: string;
        code: string;
        status: import(".prisma/client").$Enums.DiagnosticCodeStatus;
        severity: import(".prisma/client").$Enums.AlertSeverity;
        freezeFrame: import("@prisma/client/runtime/library").JsonValue | null;
        firstSeenAt: Date;
        clearedAt: Date | null;
    }[]>;
    getActive(vehicleId: string): import(".prisma/client").Prisma.PrismaPromise<{
        id: string;
        description: string;
        createdAt: Date;
        updatedAt: Date;
        lastSeenAt: Date;
        vehicleId: string;
        code: string;
        status: import(".prisma/client").$Enums.DiagnosticCodeStatus;
        severity: import(".prisma/client").$Enums.AlertSeverity;
        freezeFrame: import("@prisma/client/runtime/library").JsonValue | null;
        firstSeenAt: Date;
        clearedAt: Date | null;
    }[]>;
    clearCode(id: string): import(".prisma/client").Prisma.Prisma__DiagnosticCodeClient<{
        id: string;
        description: string;
        createdAt: Date;
        updatedAt: Date;
        lastSeenAt: Date;
        vehicleId: string;
        code: string;
        status: import(".prisma/client").$Enums.DiagnosticCodeStatus;
        severity: import(".prisma/client").$Enums.AlertSeverity;
        freezeFrame: import("@prisma/client/runtime/library").JsonValue | null;
        firstSeenAt: Date;
        clearedAt: Date | null;
    }, never, import("@prisma/client/runtime/library").DefaultArgs>;
}
