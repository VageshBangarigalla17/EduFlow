import { Injectable, NotFoundException } from '@nestjs/common';
import { StudentStatus, ActivityType, AutomationTrigger } from '@prisma/client';
import {
  IsEmail,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  Min,
  ValidateIf,
} from 'class-validator';
import { PrismaService } from '../prisma/prisma.service';
import { CommunicationsService } from '../communications/communications.service';

export class CreateStudentDto {
  @IsOptional()
  @IsString()
  leadId?: string;

  @IsString()
  @IsNotEmpty()
  firstName: string;

  @IsOptional()
  @IsString()
  lastName?: string;

  @IsString()
  @IsNotEmpty()
  phone: string;

  @ValidateIf((o: CreateStudentDto) => o.email !== undefined && o.email !== '')
  @IsEmail()
  email?: string;

  @IsOptional()
  @IsString()
  parentName?: string;

  @IsOptional()
  @IsString()
  parentPhone?: string;

  @IsNumber()
  @Min(0)
  monthlyFee: number;

  @IsOptional()
  @IsString()
  batchId?: string;

  @IsOptional()
  @IsString()
  notes?: string;
}

@Injectable()
export class StudentsService {
  constructor(
    private prisma: PrismaService,
    private comms: CommunicationsService,
  ) {}

  async create(dto: CreateStudentDto, instituteId: string) {
    const student = await this.prisma.student.create({
      data: { ...dto, instituteId },
    });

    // If converted from a lead, mark the lead as converted
    if (dto.leadId) {
      await this.prisma.lead.update({
        where: { id: dto.leadId },
        data: { isConverted: true, stage: 'ENROLLED' },
      });
      await this.prisma.leadActivity.create({
        data: {
          leadId: dto.leadId,
          type: ActivityType.CONVERTED_TO_STUDENT,
          description: `Converted to student with ID: ${student.id}`,
        },
      });
    }

    return student;
  }

  async findAll(instituteId: string, status?: StudentStatus) {
    return this.prisma.student.findMany({
      where: { instituteId, ...(status ? { status } : {}) },
      include: {
        batch: { select: { id: true, name: true } },
        _count: { select: { feeRecords: true, tasks: true } },
      },
      orderBy: { enrolledAt: 'desc' },
    });
  }

  async findOne(id: string) {
    const student = await this.prisma.student.findUnique({
      where: { id },
      include: {
        batch: true,
        feeRecords: { orderBy: { dueDate: 'desc' }, take: 12 },
        activities: { orderBy: { createdAt: 'desc' }, take: 20 },
        communicationLogs: { orderBy: { sentAt: 'desc' }, take: 20 },
        tasks: { where: { status: { not: 'DONE' } }, orderBy: { dueAt: 'asc' } },
      },
    });
    if (!student) throw new NotFoundException('Student not found');
    return student;
  }

  async markChurned(id: string, userId: string) {
    const student = await this.prisma.student.findUnique({ where: { id } });
    if (!student) throw new NotFoundException('Student not found');

    const updated = await this.prisma.student.update({
      where: { id },
      data: { status: StudentStatus.CHURNED, churnedAt: new Date() },
    });

    await this.prisma.studentActivity.create({
      data: {
        studentId: id,
        type: ActivityType.STATUS_CHANGED,
        description: `Student marked as Churned`,
        metadata: { byUserId: userId },
      },
    });

    // Trigger D+3 win-back sequence (D+7 and D+14 are handled by cron)
    await this.comms.triggerAutomation(
      AutomationTrigger.STUDENT_CHURNED,
      student.instituteId,
      { studentId: id, phone: student.parentPhone || student.phone, name: student.firstName },
    );

    return updated;
  }

  async update(id: string, data: Partial<CreateStudentDto>) {
    const student = await this.prisma.student.findUnique({ where: { id } });
    if (!student) throw new NotFoundException('Student not found');
    return this.prisma.student.update({ where: { id }, data });
  }

  async getOverdueCount(instituteId: string): Promise<number> {
    return this.prisma.feeRecord.count({
      where: { student: { instituteId }, status: 'OVERDUE' },
    });
  }
}
