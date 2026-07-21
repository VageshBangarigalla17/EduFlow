import { LeadStage, DemoResult } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CommunicationsService } from '../communications/communications.service';
export declare class CreateLeadDto {
    firstName: string;
    lastName?: string;
    phone: string;
    email?: string;
    source?: string;
    notes?: string;
    rating?: number;
    instituteId: string;
    assignedToId?: string;
}
export declare class UpdateLeadStageDto {
    stage: LeadStage;
}
export declare class SetDemoResultDto {
    result: DemoResult;
    demoScheduledAt?: string;
}
export declare class LeadsService {
    private prisma;
    private comms;
    constructor(prisma: PrismaService, comms: CommunicationsService);
    create(dto: CreateLeadDto): Promise<{
        email: string | null;
        firstName: string;
        lastName: string | null;
        phone: string;
        instituteId: string;
        id: string;
        createdAt: Date;
        updatedAt: Date;
        source: string | null;
        stage: import("@prisma/client").$Enums.LeadStage;
        demoResult: import("@prisma/client").$Enums.DemoResult | null;
        demoScheduledAt: Date | null;
        demoDoneAt: Date | null;
        notes: string | null;
        rating: number | null;
        isConverted: boolean;
        assignedToId: string | null;
    }>;
    createFromDemoForm(data: {
        firstName: string;
        phone: string;
        rating: number;
        instituteId?: string;
    }): Promise<{
        email: string | null;
        firstName: string;
        lastName: string | null;
        phone: string;
        instituteId: string;
        id: string;
        createdAt: Date;
        updatedAt: Date;
        source: string | null;
        stage: import("@prisma/client").$Enums.LeadStage;
        demoResult: import("@prisma/client").$Enums.DemoResult | null;
        demoScheduledAt: Date | null;
        demoDoneAt: Date | null;
        notes: string | null;
        rating: number | null;
        isConverted: boolean;
        assignedToId: string | null;
    } | {
        message: string;
    }>;
    findAll(instituteId: string, stage?: LeadStage): Promise<({
        _count: {
            tasks: number;
            activities: number;
        };
        assignedTo: {
            firstName: string;
            lastName: string;
            id: string;
        } | null;
    } & {
        email: string | null;
        firstName: string;
        lastName: string | null;
        phone: string;
        instituteId: string;
        id: string;
        createdAt: Date;
        updatedAt: Date;
        source: string | null;
        stage: import("@prisma/client").$Enums.LeadStage;
        demoResult: import("@prisma/client").$Enums.DemoResult | null;
        demoScheduledAt: Date | null;
        demoDoneAt: Date | null;
        notes: string | null;
        rating: number | null;
        isConverted: boolean;
        assignedToId: string | null;
    })[]>;
    findOne(id: string): Promise<{
        tasks: {
            instituteId: string;
            id: string;
            createdAt: Date;
            updatedAt: Date;
            leadId: string | null;
            studentId: string | null;
            status: import("@prisma/client").$Enums.TaskStatus;
            assignedToId: string;
            description: string | null;
            title: string;
            priority: import("@prisma/client").$Enums.TaskPriority;
            dueAt: Date | null;
            doneAt: Date | null;
            createdById: string;
        }[];
        communicationLogs: {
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
        }[];
        assignedTo: {
            firstName: string;
            lastName: string;
            id: string;
        } | null;
        activities: {
            id: string;
            createdAt: Date;
            leadId: string;
            type: import("@prisma/client").$Enums.ActivityType;
            description: string;
            metadata: import("@prisma/client/runtime/client").JsonValue | null;
        }[];
    } & {
        email: string | null;
        firstName: string;
        lastName: string | null;
        phone: string;
        instituteId: string;
        id: string;
        createdAt: Date;
        updatedAt: Date;
        source: string | null;
        stage: import("@prisma/client").$Enums.LeadStage;
        demoResult: import("@prisma/client").$Enums.DemoResult | null;
        demoScheduledAt: Date | null;
        demoDoneAt: Date | null;
        notes: string | null;
        rating: number | null;
        isConverted: boolean;
        assignedToId: string | null;
    }>;
    updateStage(id: string, dto: UpdateLeadStageDto, userId: string): Promise<{
        email: string | null;
        firstName: string;
        lastName: string | null;
        phone: string;
        instituteId: string;
        id: string;
        createdAt: Date;
        updatedAt: Date;
        source: string | null;
        stage: import("@prisma/client").$Enums.LeadStage;
        demoResult: import("@prisma/client").$Enums.DemoResult | null;
        demoScheduledAt: Date | null;
        demoDoneAt: Date | null;
        notes: string | null;
        rating: number | null;
        isConverted: boolean;
        assignedToId: string | null;
    }>;
    setDemoResult(id: string, dto: SetDemoResultDto, userId: string): Promise<{
        email: string | null;
        firstName: string;
        lastName: string | null;
        phone: string;
        instituteId: string;
        id: string;
        createdAt: Date;
        updatedAt: Date;
        source: string | null;
        stage: import("@prisma/client").$Enums.LeadStage;
        demoResult: import("@prisma/client").$Enums.DemoResult | null;
        demoScheduledAt: Date | null;
        demoDoneAt: Date | null;
        notes: string | null;
        rating: number | null;
        isConverted: boolean;
        assignedToId: string | null;
    }>;
    scheduleDemo(id: string, scheduledAt: string, userId: string): Promise<{
        email: string | null;
        firstName: string;
        lastName: string | null;
        phone: string;
        instituteId: string;
        id: string;
        createdAt: Date;
        updatedAt: Date;
        source: string | null;
        stage: import("@prisma/client").$Enums.LeadStage;
        demoResult: import("@prisma/client").$Enums.DemoResult | null;
        demoScheduledAt: Date | null;
        demoDoneAt: Date | null;
        notes: string | null;
        rating: number | null;
        isConverted: boolean;
        assignedToId: string | null;
    }>;
    private getDefaultInstituteId;
}
