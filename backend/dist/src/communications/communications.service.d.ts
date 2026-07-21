import { AutomationTrigger } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
interface TriggerContext {
    leadId?: string;
    studentId?: string;
    phone: string;
    name: string;
    [key: string]: any;
}
export declare class CommunicationsService {
    private prisma;
    constructor(prisma: PrismaService);
    triggerAutomation(trigger: AutomationTrigger, instituteId: string, context: TriggerContext): Promise<void>;
    sendManualMessage(dto: {
        phone: string;
        message: string;
        leadId?: string;
        studentId?: string;
    }): Promise<{
        id: string;
        leadId: string | null;
        studentId: string | null;
        templateId: string | null;
        channel: import("@prisma/client").$Enums.MessageChannel;
        status: import("@prisma/client").$Enums.MessageStatus;
        errorMessage: string | null;
        recipient: string;
        messageBody: string;
        sentAt: Date;
        deliveredAt: Date | null;
        failedAt: Date | null;
    }>;
    getLogsForLead(leadId: string): Promise<{
        id: string;
        leadId: string | null;
        studentId: string | null;
        templateId: string | null;
        channel: import("@prisma/client").$Enums.MessageChannel;
        status: import("@prisma/client").$Enums.MessageStatus;
        errorMessage: string | null;
        recipient: string;
        messageBody: string;
        sentAt: Date;
        deliveredAt: Date | null;
        failedAt: Date | null;
    }[]>;
    getLogsForStudent(studentId: string): Promise<{
        id: string;
        leadId: string | null;
        studentId: string | null;
        templateId: string | null;
        channel: import("@prisma/client").$Enums.MessageChannel;
        status: import("@prisma/client").$Enums.MessageStatus;
        errorMessage: string | null;
        recipient: string;
        messageBody: string;
        sentAt: Date;
        deliveredAt: Date | null;
        failedAt: Date | null;
    }[]>;
    interpolate(template: string, context: Record<string, any>): string;
    private mockSendWhatsApp;
}
export {};
