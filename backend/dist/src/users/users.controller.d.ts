import { UsersService } from './users.service';
export declare class UsersController {
    private users;
    constructor(users: UsersService);
    me(user: any): Promise<{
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
    updateMe(user: any, body: any): Promise<{
        id: string;
        updatedAt: Date;
        email: string;
        firstName: string;
        lastName: string;
        role: import(".prisma/client").$Enums.Role;
        avatarUrl: string;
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
    findOne(id: string): Promise<{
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
}
