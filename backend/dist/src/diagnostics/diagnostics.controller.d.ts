import { DiagnosticsService } from './diagnostics.service';
export declare class DiagnosticsController {
    private diagnostics;
    constructor(diagnostics: DiagnosticsService);
    findAll(id: string): import(".prisma/client").Prisma.PrismaPromise<{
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
    getActive(id: string): import(".prisma/client").Prisma.PrismaPromise<{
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
    clear(id: string): import(".prisma/client").Prisma.Prisma__DiagnosticCodeClient<{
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
