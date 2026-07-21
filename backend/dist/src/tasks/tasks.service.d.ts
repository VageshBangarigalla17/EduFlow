import { TaskStatus, TaskPriority } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
export declare class TasksService {
    private prisma;
    constructor(prisma: PrismaService);
    findAll(instituteId: string, status?: TaskStatus, priority?: TaskPriority): Promise<({
        lead: {
            firstName: string;
            phone: string;
            id: string;
        } | null;
        student: {
            firstName: string;
            phone: string;
            id: string;
            parentPhone: string | null;
        } | null;
        assignedTo: {
            firstName: string;
            lastName: string;
            id: string;
        };
    } & {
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
    })[]>;
    update(id: string, data: {
        status?: TaskStatus;
        title?: string;
        description?: string;
    }): Promise<{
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
    }>;
    create(data: {
        instituteId: string;
        assignedToId: string;
        createdById: string;
        leadId?: string;
        studentId?: string;
        title: string;
        description?: string;
        priority?: TaskPriority;
        dueAt?: string;
    }): Promise<{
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
    }>;
}
