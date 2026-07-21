import { PrismaService } from '../prisma/prisma.service';
export declare class DashboardService {
    private prisma;
    constructor(prisma: PrismaService);
    getDailyMetrics(instituteId: string): Promise<{
        demosToday: number;
        overdueFeesCount: number;
        pendingTasksCount: number;
        highPriorityTasksCount: number;
        activeStudents: number;
        newLeadsToday: number;
        recentTasks: ({
            lead: {
                firstName: string;
                phone: string;
            } | null;
            student: {
                firstName: string;
                phone: string;
            } | null;
            assignedTo: {
                firstName: string;
                lastName: string;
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
        })[];
    }>;
}
