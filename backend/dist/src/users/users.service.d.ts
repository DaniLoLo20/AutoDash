import { PrismaService } from '../database/prisma.service';
export declare class UsersService {
    private prisma;
    constructor(prisma: PrismaService);
    findById(id: string): Promise<{
        id: string;
        isActive: boolean;
        createdAt: Date;
        updatedAt: Date;
        email: string;
        firstName: string;
        lastName: string;
        role: import(".prisma/client").$Enums.Role;
        isEmailVerified: boolean;
        avatarUrl: string | null;
        phone: string | null;
        timezone: string;
        locale: string;
        lastLoginAt: Date | null;
    }>;
    findByEmail(email: string): Promise<{
        id: string;
        isActive: boolean;
        createdAt: Date;
        updatedAt: Date;
        email: string;
        password: string;
        firstName: string;
        lastName: string;
        role: import(".prisma/client").$Enums.Role;
        isEmailVerified: boolean;
        avatarUrl: string | null;
        phone: string | null;
        timezone: string;
        locale: string;
        lastLoginAt: Date | null;
    }>;
    findAll(page?: number, limit?: number): Promise<{
        users: {
            id: string;
            isActive: boolean;
            createdAt: Date;
            email: string;
            firstName: string;
            lastName: string;
            role: import(".prisma/client").$Enums.Role;
            lastLoginAt: Date;
        }[];
        total: number;
        page: number;
        limit: number;
        totalPages: number;
    }>;
    update(id: string, data: any): Promise<{
        id: string;
        updatedAt: Date;
        email: string;
        firstName: string;
        lastName: string;
        role: import(".prisma/client").$Enums.Role;
        avatarUrl: string;
    }>;
}
