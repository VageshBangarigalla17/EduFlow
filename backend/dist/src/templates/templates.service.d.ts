import { PrismaService } from '../prisma/prisma.service';
export declare class TemplatesService {
    private prisma;
    constructor(prisma: PrismaService);
    findAll(instituteId: string): Promise<{
        instituteId: string;
        id: string;
        isActive: boolean;
        createdAt: Date;
        updatedAt: Date;
        name: string;
        trigger: import("@prisma/client").$Enums.AutomationTrigger | null;
        channel: import("@prisma/client").$Enums.MessageChannel;
        body: string;
    }[]>;
    create(data: {
        name: string;
        trigger?: string;
        body: string;
        channel?: string;
    }, instituteId: string): Promise<{
        instituteId: string;
        id: string;
        isActive: boolean;
        createdAt: Date;
        updatedAt: Date;
        name: string;
        trigger: import("@prisma/client").$Enums.AutomationTrigger | null;
        channel: import("@prisma/client").$Enums.MessageChannel;
        body: string;
    }>;
    update(id: string, data: {
        name?: string;
        body?: string;
        trigger?: string;
    }): Promise<{
        instituteId: string;
        id: string;
        isActive: boolean;
        createdAt: Date;
        updatedAt: Date;
        name: string;
        trigger: import("@prisma/client").$Enums.AutomationTrigger | null;
        channel: import("@prisma/client").$Enums.MessageChannel;
        body: string;
    }>;
    remove(id: string): Promise<{
        instituteId: string;
        id: string;
        isActive: boolean;
        createdAt: Date;
        updatedAt: Date;
        name: string;
        trigger: import("@prisma/client").$Enums.AutomationTrigger | null;
        channel: import("@prisma/client").$Enums.MessageChannel;
        body: string;
    }>;
}
