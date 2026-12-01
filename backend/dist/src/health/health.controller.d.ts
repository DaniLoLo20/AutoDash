import { PrismaService } from '../database/prisma.service';
export declare class HealthController {
    private prisma;
    constructor(prisma: PrismaService);
    health(): Promise<{
        status: string;
        timestamp: string;
        version: string;
        services: {
            database: string;
            api: string;
        };
    }>;
}
