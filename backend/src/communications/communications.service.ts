import { Injectable } from '@nestjs/common';
import { AutomationTrigger, MessageChannel, MessageStatus } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';

interface TriggerContext {
  leadId?: string;
  studentId?: string;
  phone: string;
  name: string;
  [key: string]: any;
}

@Injectable()
export class CommunicationsService {
  constructor(private prisma: PrismaService) {}

  /**
   * Core method — resolves applicable automation rules for a trigger
   * and dispatches mock WhatsApp messages
   */
  async triggerAutomation(
    trigger: AutomationTrigger,
    instituteId: string,
    context: TriggerContext,
  ) {
    const rules = await this.prisma.automationRule.findMany({
      where: { trigger, instituteId, isActive: true },
      include: { template: true },
    });

    for (const rule of rules) {
      if (!rule.template) continue;

      const messageBody = this.interpolate(rule.template.body, context);

      // Log the automation
      const log = await this.prisma.automationLog.create({
        data: {
          ruleId: rule.id,
          leadId: context.leadId,
          studentId: context.studentId,
          trigger,
          status: MessageStatus.QUEUED,
        },
      });

      // Mock send — in production swap with WhatsApp API call
      const success = await this.mockSendWhatsApp(context.phone, messageBody);

      // Save communication log
      await this.prisma.communicationLog.create({
        data: {
          leadId: context.leadId,
          studentId: context.studentId,
          templateId: rule.template.id,
          channel: MessageChannel.WHATSAPP,
          recipient: context.phone,
          messageBody,
          status: success ? MessageStatus.SENT : MessageStatus.FAILED,
          sentAt: new Date(),
        },
      });

      // Update automation log status
      await this.prisma.automationLog.update({
        where: { id: log.id },
        data: { status: success ? MessageStatus.SENT : MessageStatus.FAILED },
      });
    }
  }

  async sendManualMessage(
    dto: {
      phone: string;
      message: string;
      leadId?: string;
      studentId?: string;
    },
  ) {
    const success = await this.mockSendWhatsApp(dto.phone, dto.message);

    return this.prisma.communicationLog.create({
      data: {
        leadId: dto.leadId,
        studentId: dto.studentId,
        channel: MessageChannel.WHATSAPP,
        recipient: dto.phone,
        messageBody: dto.message,
        status: success ? MessageStatus.SENT : MessageStatus.FAILED,
        sentAt: new Date(),
      },
    });
  }

  async getLogsForLead(leadId: string) {
    return this.prisma.communicationLog.findMany({
      where: { leadId },
      orderBy: { sentAt: 'desc' },
    });
  }

  async getLogsForStudent(studentId: string) {
    return this.prisma.communicationLog.findMany({
      where: { studentId },
      orderBy: { sentAt: 'desc' },
    });
  }

  /** Interpolates {{variable}} placeholders in message templates */
  interpolate(template: string, context: Record<string, any>): string {
    return template.replace(/\{\{(\w+)\}\}/g, (_, key) => context[key] ?? `{{${key}}}`);
  }

  /** Mock WhatsApp sender — replace with Twilio/Meta API in production */
  private async mockSendWhatsApp(phone: string, message: string): Promise<boolean> {
    console.log(`[MOCK WhatsApp] To: ${phone}`);
    console.log(`[MOCK WhatsApp] Message: ${message}`);
    // Always succeeds in mock mode
    return true;
  }
}
