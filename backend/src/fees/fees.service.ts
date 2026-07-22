import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { FeeStatus } from '@prisma/client';
import {
  IsDateString,
  IsInt,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  Max,
  Min,
} from 'class-validator';
import { PrismaService } from '../prisma/prisma.service';
import { CommunicationsService } from '../communications/communications.service';

export class CreateFeeRecordDto {
  @IsString()
  @IsNotEmpty()
  studentId: string;

  @IsInt()
  @Min(1)
  @Max(12)
  month: number;

  @IsInt()
  @Min(2000)
  year: number;

  @IsNumber()
  @Min(0)
  amountDue: number;

  @IsDateString()
  dueDate: string;
}

export class MarkAsPaidDto {
  @IsNumber()
  @Min(0)
  amount: number;

  @IsOptional()
  @IsString()
  paymentMethod?: string;

  @IsOptional()
  @IsString()
  reference?: string;

  @IsOptional()
  @IsString()
  notes?: string;
}

@Injectable()
export class FeesService {
  constructor(
    private prisma: PrismaService,
    private comms: CommunicationsService,
  ) {}

  async createFeeRecord(dto: CreateFeeRecordDto) {
    const student = await this.prisma.student.findUnique({ where: { id: dto.studentId } });
    if (!student) throw new NotFoundException('Student not found');

    return this.prisma.feeRecord.create({
      data: {
        studentId: dto.studentId,
        month: dto.month,
        year: dto.year,
        amountDue: dto.amountDue,
        dueDate: new Date(dto.dueDate),
        status: FeeStatus.PENDING,
      },
    });
  }

  async markAsPaid(feeRecordId: string, dto: MarkAsPaidDto) {
    const record = await this.prisma.feeRecord.findUnique({
      where: { id: feeRecordId },
      include: { student: true },
    });
    if (!record) throw new NotFoundException('Fee record not found');

    const totalPaid = record.amountPaid + dto.amount;
    const newStatus =
      totalPaid >= record.amountDue + record.lateFeeAmount
        ? FeeStatus.PAID
        : FeeStatus.PENDING;

    await this.prisma.feePayment.create({
      data: {
        feeRecordId,
        amount: dto.amount,
        paymentMethod: dto.paymentMethod,
        reference: dto.reference,
        notes: dto.notes,
      },
    });

    return this.prisma.feeRecord.update({
      where: { id: feeRecordId },
      data: {
        amountPaid: totalPaid,
        status: newStatus,
        paidAt: newStatus === FeeStatus.PAID ? new Date() : null,
      },
    });
  }

  async getStudentFees(studentId: string) {
    return this.prisma.feeRecord.findMany({
      where: { studentId },
      include: { payments: true },
      orderBy: [{ year: 'desc' }, { month: 'desc' }],
    });
  }

  async getOverdueByInstitute(instituteId: string) {
    return this.prisma.feeRecord.findMany({
      where: {
        status: { in: [FeeStatus.OVERDUE, FeeStatus.PENDING] },
        dueDate: { lt: new Date() },
        student: { instituteId },
      },
      include: {
        student: {
          select: { id: true, firstName: true, lastName: true, phone: true, parentPhone: true },
        },
        payments: true,
      },
      orderBy: { dueDate: 'asc' },
    });
  }

  /** Called by cron: marks overdue records, applies late fees, sends reminders */
  async processDailyFeeReminders(instituteId: string) {
    const now = new Date();
    const processed = { reminded: 0, markedOverdue: 0, tasksCreated: 0 };

    const pendingFees = await this.prisma.feeRecord.findMany({
      where: {
        status: { in: [FeeStatus.PENDING, FeeStatus.OVERDUE] },
        student: { instituteId, status: 'ACTIVE' },
      },
      include: {
        student: {
          select: { id: true, firstName: true, phone: true, parentPhone: true, instituteId: true },
        },
      },
    });

    for (const fee of pendingFees) {
      const daysUntilDue = Math.ceil((fee.dueDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
      const daysOverdue = -daysUntilDue;
      const contactPhone = fee.student.parentPhone || fee.student.phone;
      const context = {
        studentId: fee.student.id,
        phone: contactPhone,
        name: fee.student.firstName,
        fee_amount: `₹${fee.amountDue}`,
        due_date: fee.dueDate.toDateString(),
      };

      if (daysUntilDue === 3) {
        await this.comms.triggerAutomation('FEE_DUE_3_DAYS', fee.student.instituteId, context);
        processed.reminded++;
      } else if (daysUntilDue === 1) {
        await this.comms.triggerAutomation('FEE_DUE_1_DAY', fee.student.instituteId, context);
        processed.reminded++;
      } else if (daysOverdue === 2) {
        // Apply late fee and mark overdue
        await this.prisma.feeRecord.update({
          where: { id: fee.id },
          data: { status: FeeStatus.OVERDUE, lateFeeAmount: 100 },
        });
        await this.comms.triggerAutomation('FEE_OVERDUE_2_DAYS', fee.student.instituteId, context);
        processed.markedOverdue++;
      } else if (daysOverdue === 5) {
        await this.comms.triggerAutomation('FEE_OVERDUE_5_DAYS', fee.student.instituteId, context);
        // Create high-priority call task
        const admins = await this.prisma.user.findMany({
          where: { instituteId: fee.student.instituteId, role: { in: ['INSTITUTE_ADMIN', 'TEACHER'] } },
          take: 1,
        });
        if (admins.length) {
          await this.prisma.task.create({
            data: {
              instituteId: fee.student.instituteId,
              assignedToId: admins[0].id,
              createdById: admins[0].id,
              studentId: fee.student.id,
              title: `URGENT: Call ${fee.student.firstName}'s parent — Fee overdue 5 days`,
              description: `Fee of ₹${fee.amountDue} is now 5 days overdue. Immediate follow-up required.`,
              priority: 'HIGH',
            },
          });
          processed.tasksCreated++;
        }
      }
    }

    return processed;
  }
}
