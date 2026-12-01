import { NotificationsService } from './notifications.service';
export declare class NotificationsController {
    private svc;
    constructor(svc: NotificationsService);
    findAll(u: any): import(".prisma/client").Prisma.PrismaPromise<{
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
    unread(u: any): Promise<{
        count: number;
    }>;
    read(id: string): import(".prisma/client").Prisma.Prisma__NotificationClient<{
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
    readAll(u: any): import(".prisma/client").Prisma.PrismaPromise<import(".prisma/client").Prisma.BatchPayload>;
}
