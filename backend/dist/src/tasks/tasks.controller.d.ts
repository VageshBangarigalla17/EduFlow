import { TaskStatus, TaskPriority } from '@prisma/client';
import { TasksService } from './tasks.service';
export declare class TasksController {
    private tasksService;
    constructor(tasksService: TasksService);
    findAll(user: any, status?: TaskStatus, priority?: TaskPriority): Promise<({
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
    create(body: any, user: any): Promise<{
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
    update(id: string, body: any): Promise<{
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
