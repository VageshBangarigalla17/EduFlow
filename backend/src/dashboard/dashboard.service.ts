import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class DashboardService {
  constructor(private prisma: PrismaService) {}

  async getDailyMetrics(instituteId: string) {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const [
      demosToday,
      overdueFeesCount,
      pendingTasksCount,
      highPriorityTasksCount,
      activeStudents,
      newLeadsToday,
      recentTasks,
    ] = await Promise.all([
      // Demos scheduled today
      this.prisma.lead.count({
        where: {
          instituteId,
          demoScheduledAt: { gte: today, lt: tomorrow },
        },
      }),
      // Overdue fees
      this.prisma.feeRecord.count({
        where: { status: 'OVERDUE', student: { instituteId } },
      }),
      // Pending tasks
      this.prisma.task.count({
        where: { instituteId, status: { in: ['PENDING', 'IN_PROGRESS'] } },
      }),
      // High-priority pending tasks
      this.prisma.task.count({
        where: { instituteId, priority: 'HIGH', status: { not: 'DONE' } },
      }),
      // Active students count
      this.prisma.student.count({ where: { instituteId, status: 'ACTIVE' } }),
      // New leads captured today
      this.prisma.lead.count({
        where: { instituteId, createdAt: { gte: today, lt: tomorrow } },
      }),
      // Recent tasks
      this.prisma.task.findMany({
        where: { instituteId, status: { not: 'DONE' } },
        include: {
          assignedTo: { select: { firstName: true, lastName: true } },
          lead: { select: { firstName: true, phone: true } },
          student: { select: { firstName: true, phone: true } },
        },
        orderBy: [{ priority: 'asc' }, { dueAt: 'asc' }],
        take: 10,
      }),
    ]);

    return {
      demosToday,
      overdueFeesCount,
      pendingTasksCount,
      highPriorityTasksCount,
      activeStudents,
      newLeadsToday,
      recentTasks,
    };
  }
}
