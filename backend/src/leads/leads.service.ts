import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { LeadStage, DemoResult, ActivityType, AutomationTrigger } from '@prisma/client';
import {
  IsDateString,
  IsEmail,
  IsEnum,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  Max,
  Min,
  ValidateIf,
} from 'class-validator';
import { PrismaService } from '../prisma/prisma.service';
import { CommunicationsService } from '../communications/communications.service';

export class CreateLeadDto {
  @IsString()
  @IsNotEmpty()
  firstName: string;

  @IsOptional()
  @IsString()
  lastName?: string;

  @IsString()
  @IsNotEmpty()
  phone: string;

  @ValidateIf((o: CreateLeadDto) => o.email !== undefined && o.email !== '')
  @IsEmail()
  email?: string;

  @IsOptional()
  @IsString()
  source?: string;

  @IsOptional()
  @IsString()
  notes?: string;

  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(5)
  rating?: number;

  @IsOptional()
  @IsString()
  instituteId: string;

  @IsOptional()
  @IsString()
  assignedToId?: string;
}

export class UpdateLeadStageDto {
  @IsEnum(LeadStage)
  stage: LeadStage;
}

export class SetDemoResultDto {
  @IsEnum(DemoResult)
  result: DemoResult;

  @IsOptional()
  @IsDateString()
  demoScheduledAt?: string;
}

@Injectable()
export class LeadsService {
  constructor(
    private prisma: PrismaService,
    private comms: CommunicationsService,
  ) {}

  async create(dto: CreateLeadDto) {
    const lead = await this.prisma.lead.create({
      data: {
        ...dto,
        stage: LeadStage.NEW,
      },
    });

    await this.prisma.leadActivity.create({
      data: {
        leadId: lead.id,
        type: ActivityType.STAGE_CHANGED,
        description: `Lead created from source: ${dto.source || 'manual'}`,
      },
    });

    // Trigger LEAD_CAPTURED automation
    await this.comms.triggerAutomation(
      AutomationTrigger.LEAD_CAPTURED,
      lead.instituteId,
      { leadId: lead.id, phone: lead.phone, name: lead.firstName },
    );

    return lead;
  }

  // Public endpoint for website demo feedback form
  async createFromDemoForm(data: {
    firstName: string;
    phone: string;
    rating: number;
    instituteId?: string;
  }) {
    if (data.rating < 4) {
      // Low rating — don't auto-create a lead, just log it
      return { message: 'Thank you for your feedback!' };
    }

    return this.create({
      firstName: data.firstName,
      phone: data.phone,
      rating: data.rating,
      source: 'website_demo_form',
      instituteId: data.instituteId || await this.getDefaultInstituteId(),
    });
  }

  async findAll(instituteId: string, stage?: LeadStage) {
    return this.prisma.lead.findMany({
      where: {
        instituteId,
        ...(stage ? { stage } : {}),
        isConverted: false,
      },
      include: {
        assignedTo: { select: { id: true, firstName: true, lastName: true } },
        _count: { select: { tasks: true, activities: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findOne(id: string) {
    const lead = await this.prisma.lead.findUnique({
      where: { id },
      include: {
        assignedTo: { select: { id: true, firstName: true, lastName: true } },
        activities: { orderBy: { createdAt: 'desc' } },
        communicationLogs: { orderBy: { sentAt: 'desc' } },
        tasks: { orderBy: { createdAt: 'desc' } },
      },
    });
    if (!lead) throw new NotFoundException('Lead not found');
    return lead;
  }

  async updateStage(id: string, dto: UpdateLeadStageDto, userId: string) {
    const lead = await this.prisma.lead.findUnique({ where: { id } });
    if (!lead) throw new NotFoundException('Lead not found');

    const updated = await this.prisma.lead.update({
      where: { id },
      data: { stage: dto.stage },
    });

    await this.prisma.leadActivity.create({
      data: {
        leadId: id,
        type: ActivityType.STAGE_CHANGED,
        description: `Stage changed from ${lead.stage} to ${dto.stage}`,
        metadata: { from: lead.stage, to: dto.stage, byUserId: userId },
      },
    });

    return updated;
  }

  async setDemoResult(id: string, dto: SetDemoResultDto, userId: string) {
    const lead = await this.prisma.lead.findUnique({ where: { id } });
    if (!lead) throw new NotFoundException('Lead not found');

    const updated = await this.prisma.lead.update({
      where: { id },
      data: {
        demoResult: dto.result,
        demoDoneAt: new Date(),
        stage: LeadStage.DEMO_DONE,
      },
    });

    await this.prisma.leadActivity.create({
      data: {
        leadId: id,
        type: ActivityType.DEMO_RESULT_SET,
        description: `Demo result set to ${dto.result}`,
        metadata: { result: dto.result, byUserId: userId },
      },
    });

    // Conditional automation — the core differentiator
    const trigger =
      dto.result === DemoResult.GOOD
        ? AutomationTrigger.DEMO_DONE_GOOD
        : AutomationTrigger.DEMO_DONE_OK;

    await this.comms.triggerAutomation(trigger, lead.instituteId, {
      leadId: lead.id,
      phone: lead.phone,
      name: lead.firstName,
    });

    // If OK, also create a "Call Parent" task
    if (dto.result === DemoResult.OK) {
      await this.prisma.task.create({
        data: {
          instituteId: lead.instituteId,
          assignedToId: lead.assignedToId || userId,
          createdById: userId,
          leadId: lead.id,
          title: `Call ${lead.firstName}'s parent — Demo was OK`,
          description: 'Follow up on demo. Parent showed moderate interest.',
          priority: 'NORMAL',
        },
      });
    }

    return updated;
  }

  async scheduleDemo(id: string, scheduledAt: string, userId: string) {
    const lead = await this.prisma.lead.findUnique({ where: { id } });
    if (!lead) throw new NotFoundException('Lead not found');

    const updated = await this.prisma.lead.update({
      where: { id },
      data: {
        demoScheduledAt: new Date(scheduledAt),
        stage: LeadStage.DEMO_SCHEDULED,
      },
    });

    await this.prisma.leadActivity.create({
      data: {
        leadId: id,
        type: ActivityType.STAGE_CHANGED,
        description: `Demo scheduled for ${scheduledAt}`,
        metadata: { scheduledAt, byUserId: userId },
      },
    });

    // Trigger demo reminder automation
    await this.comms.triggerAutomation(
      AutomationTrigger.DEMO_REMINDER,
      lead.instituteId,
      { leadId: lead.id, phone: lead.phone, name: lead.firstName, demoAt: scheduledAt },
    );

    return updated;
  }

  private async getDefaultInstituteId(): Promise<string> {
    const institute = await this.prisma.institute.findFirst({
      where: { isActive: true },
    });
    if (!institute) throw new BadRequestException('No active institute configured');
    return institute.id;
  }
}
