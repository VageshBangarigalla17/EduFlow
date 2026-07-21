import { TemplatesService } from './templates.service';
export declare class TemplatesController {
    private templatesService;
    constructor(templatesService: TemplatesService);
    findAll(user: any): Promise<{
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
    create(body: any, user: any): Promise<{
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
    update(id: string, body: any): Promise<{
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
