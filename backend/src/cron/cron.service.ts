import { Injectable } from '@nestjs/common';
import { Cron } from '@nestjs/schedule';
import { AutomationTrigger } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CommunicationsService } from '../communications/communications.service';

@Injectable()
export class CronService {
  constructor(
    private prisma: PrismaService,
    private comms: CommunicationsService,
  ) {}

  /** Runs daily at 8:00 AM — processes fee reminders for all institutes */
  @Cron('0 8 * * *', { name: 'daily-fee-reminders' })
  async runDailyFeeReminders() {
    console.log('[CRON] Running daily fee reminders...');
    const institutes = await this.prisma.institute.findMany({ where: { isActive: true } });

    for (const institute of institutes) {
      await this.processFeeRemindersForInstitute(institute.id);
    }
    console.log('[CRON] Fee reminders complete.');
  }

  /** Runs daily at 9:00 AM — sends win-back messages on D+7 and D+14 for churned students */
  @Cron('0 9 * * *', { name: 'win-back-sequences' })
  async runWinBackSequences() {
    console.log('[CRON] Running win-back sequences...');
    const now = new Date();

    const churnedStudents = await this.prisma.student.findMany({
      where: { status: 'CHURNED', churnedAt: { not: null } },
    });

    for (const student of churnedStudents) {
      if (!student.churnedAt) continue;
      const daysSinceChurn = Math.floor(
        (now.getTime() - student.churnedAt.getTime()) / (1000 * 60 * 60 * 24),
      );

      const contact = student.parentPhone || student.phone;
      const context = { studentId: student.id, phone: contact, name: student.firstName };

      // Check if already sent for this day to avoid duplicates
      const winBackKey = daysSinceChurn === 7 ? AutomationTrigger.WINBACK_D7 : AutomationTrigger.WINBACK_D14;

      if (daysSinceChurn === 7) {
        const alreadySent = await this.prisma.winBackLog.findFirst({
          where: { studentId: student.id, trigger: AutomationTrigger.WINBACK_D7 },
        });
        if (!alreadySent) {
          await this.comms.triggerAutomation(AutomationTrigger.WINBACK_D7, student.instituteId, context);
          await this.prisma.winBackLog.create({
            data: { studentId: student.id, trigger: AutomationTrigger.WINBACK_D7, status: 'SENT' },
          });
        }
      } else if (daysSinceChurn === 14) {
        const alreadySent = await this.prisma.winBackLog.findFirst({
          where: { studentId: student.id, trigger: AutomationTrigger.WINBACK_D14 },
        });
        if (!alreadySent) {
          await this.comms.triggerAutomation(AutomationTrigger.WINBACK_D14, student.instituteId, context);
          await this.prisma.winBackLog.create({
            data: { studentId: student.id, trigger: AutomationTrigger.WINBACK_D14, status: 'SENT' },
          });
          // Move to INACTIVE after D+14 (final win-back attempt)
          await this.prisma.student.update({
            where: { id: student.id },
            data: { status: 'INACTIVE' },
          });
        }
      }
    }
    console.log('[CRON] Win-back sequences complete.');
  }

  private async processFeeRemindersForInstitute(instituteId: string) {
    const now = new Date();

    const fees = await this.prisma.feeRecord.findMany({
      where: {
        status: { in: ['PENDING', 'OVERDUE'] },
        student: { instituteId, status: 'ACTIVE' },
      },
      include: {
        student: {
          select: { id: true, firstName: true, phone: true, parentPhone: true, instituteId: true },
        },
      },
    });

    for (const fee of fees) {
      const msPerDay = 1000 * 60 * 60 * 24;
      const daysUntilDue = Math.ceil((fee.dueDate.getTime() - now.getTime()) / msPerDay);
      const contact = fee.student.parentPhone || fee.student.phone;
      const context = {
        studentId: fee.student.id,
        phone: contact,
        name: fee.student.firstName,
        fee_amount: `₹${fee.amountDue}`,
        due_date: fee.dueDate.toLocaleDateString('en-IN'),
      };

      if (daysUntilDue === 3) {
        await this.comms.triggerAutomation('FEE_DUE_3_DAYS', instituteId, context);
      } else if (daysUntilDue === 1) {
        await this.comms.triggerAutomation('FEE_DUE_1_DAY', instituteId, context);
      } else if (daysUntilDue === -2) {
        await this.prisma.feeRecord.update({
          where: { id: fee.id },
          data: { status: 'OVERDUE', lateFeeAmount: 100 },
        });
        await this.comms.triggerAutomation('FEE_OVERDUE_2_DAYS', instituteId, context);
      } else if (daysUntilDue === -5) {
        await this.comms.triggerAutomation('FEE_OVERDUE_5_DAYS', instituteId, context);
        const assigned = await this.prisma.user.findFirst({
          where: { instituteId, role: { in: ['INSTITUTE_ADMIN', 'TEACHER'] }, isActive: true },
        });
        if (assigned) {
          await this.prisma.task.create({
            data: {
              instituteId,
              assignedToId: assigned.id,
              createdById: assigned.id,
              studentId: fee.student.id,
              title: `URGENT: Call ${fee.student.firstName}'s parent`,
              description: `Fee ₹${fee.amountDue} overdue by 5 days. Immediate action required.`,
              priority: 'HIGH',
            },
          });
        }
      }
    }
  }
}
