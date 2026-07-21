import { Injectable, NotFoundException } from '@nestjs/common';
import { TaskStatus, TaskPriority } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class TasksService {
  constructor(private prisma: PrismaService) {}

  async findAll(instituteId: string, status?: TaskStatus, priority?: TaskPriority) {
    return this.prisma.task.findMany({
      where: {
        instituteId,
        ...(status ? { status } : {}),
        ...(priority ? { priority } : {}),
      },
      include: {
        assignedTo: { select: { id: true, firstName: true, lastName: true } },
        lead: { select: { id: true, firstName: true, phone: true } },
        student: { select: { id: true, firstName: true, phone: true, parentPhone: true } },
      },
      orderBy: [{ priority: 'asc' }, { dueAt: 'asc' }, { createdAt: 'desc' }],
    });
  }

  async update(id: string, data: { status?: TaskStatus; title?: string; description?: string }) {
    const task = await this.prisma.task.findUnique({ where: { id } });
    if (!task) throw new NotFoundException('Task not found');
    return this.prisma.task.update({
      where: { id },
      data: {
        ...data,
        ...(data.status === TaskStatus.DONE ? { doneAt: new Date() } : {}),
      },
    });
  }

  async create(data: {
    instituteId: string;
    assignedToId: string;
    createdById: string;
    leadId?: string;
    studentId?: string;
    title: string;
    description?: string;
    priority?: TaskPriority;
    dueAt?: string;
  }) {
    return this.prisma.task.create({
      data: {
        ...data,
        dueAt: data.dueAt ? new Date(data.dueAt) : undefined,
      },
    });
  }
}
