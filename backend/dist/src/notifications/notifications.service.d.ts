import { PrismaService } from '../database/prisma.service';
export declare class NotificationsService {
    private prisma;
    constructor(prisma: PrismaService);
    findAll(userId: string): import(".prisma/client").Prisma.PrismaPromise<{
        id: string;
        createdAt: Date;
        userId: string;
        type: import(".prisma/client").$Enums.NotificationType;
        title: string;
        message: string;
        isRead: boolean;
        linkType: string | null;
        linkId: string | null;
        metadata: import("@prisma/client/runtime/library").JsonValue | null;
        readAt: Date | null;
    }[]>;
    markRead(id: string): import(".prisma/client").Prisma.Prisma__NotificationClient<{
        id: string;
        createdAt: Date;
        userId: string;
        type: import(".prisma/client").$Enums.NotificationType;
        title: string;
        message: string;
        isRead: boolean;
        linkType: string | null;
        linkId: string | null;
        metadata: import("@prisma/client/runtime/library").JsonValue | null;
        readAt: Date | null;
    }, never, import("@prisma/client/runtime/library").DefaultArgs>;
    markAllRead(userId: string): import(".prisma/client").Prisma.PrismaPromise<import(".prisma/client").Prisma.BatchPayload>;
    getUnreadCount(userId: string): Promise<{
        count: number;
    }>;
}
