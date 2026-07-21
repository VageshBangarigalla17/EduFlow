import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class TemplatesService {
  constructor(private prisma: PrismaService) {}

  async findAll(instituteId: string) {
    return this.prisma.messageTemplate.findMany({
      where: { instituteId },
      orderBy: { createdAt: 'desc' },
    });
  }

  async create(data: { name: string; trigger?: string; body: string; channel?: string }, instituteId: string) {
    return this.prisma.messageTemplate.create({
      data: {
        name: data.name,
        trigger: data.trigger as any,
        body: data.body,
        channel: (data.channel as any) || 'WHATSAPP',
        instituteId,
      },
    });
  }

  async update(id: string, data: { name?: string; body?: string; trigger?: string }) {
    const tpl = await this.prisma.messageTemplate.findUnique({ where: { id } });
    if (!tpl) throw new NotFoundException('Template not found');
    return this.prisma.messageTemplate.update({
      where: { id },
      data: { ...data, trigger: data.trigger as any },
    });
  }

  async remove(id: string) {
    return this.prisma.messageTemplate.update({
      where: { id },
      data: { isActive: false },
    });
  }
}
