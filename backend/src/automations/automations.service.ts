import {
  Injectable,
  NotFoundException,
  ForbiddenException,
  BadRequestException,
} from '@nestjs/common';
import { AutomationTrigger } from '@prisma/client';
import {
  IsBoolean,
  IsEnum,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  Min,
} from 'class-validator';
import { PrismaService } from '../prisma/prisma.service';

export class CreateAutomationRuleDto {
  @IsString()
  @IsNotEmpty()
  name: string;

  @IsEnum(AutomationTrigger)
  trigger: AutomationTrigger;

  @IsOptional()
  @IsString()
  templateId?: string;

  @IsOptional()
  @IsInt()
  @Min(0)
  delayHours?: number;

  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}

export class UpdateAutomationRuleDto {
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  name?: string;

  @IsOptional()
  @IsEnum(AutomationTrigger)
  trigger?: AutomationTrigger;

  @IsOptional()
  @IsString()
  templateId?: string;

  @IsOptional()
  @IsInt()
  @Min(0)
  delayHours?: number;

  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}

@Injectable()
export class AutomationsService {
  constructor(private prisma: PrismaService) {}

  getTriggers() {
    return Object.values(AutomationTrigger);
  }

  async findAll(instituteId: string) {
    if (!instituteId) throw new BadRequestException('No institute associated with this account');
    return this.prisma.automationRule.findMany({
      where: { instituteId },
      include: {
        template: { select: { id: true, name: true, body: true, channel: true } },
        _count: { select: { automationLogs: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  private async assertTemplateInInstitute(templateId: string, instituteId: string) {
    const template = await this.prisma.messageTemplate.findUnique({
      where: { id: templateId },
    });
    if (!template || template.instituteId !== instituteId) {
      throw new BadRequestException('Template not found in this institute');
    }
  }

  async create(dto: CreateAutomationRuleDto, instituteId: string) {
    if (!instituteId) throw new BadRequestException('No institute associated with this account');
    if (dto.templateId) {
      await this.assertTemplateInInstitute(dto.templateId, instituteId);
    }
    return this.prisma.automationRule.create({
      data: {
        instituteId,
        name: dto.name,
        trigger: dto.trigger,
        templateId: dto.templateId,
        delayHours: dto.delayHours ?? 0,
        isActive: dto.isActive ?? true,
      },
      include: { template: { select: { id: true, name: true } } },
    });
  }

  async update(id: string, dto: UpdateAutomationRuleDto, instituteId: string) {
    const rule = await this.prisma.automationRule.findUnique({ where: { id } });
    if (!rule) throw new NotFoundException('Automation rule not found');
    if (rule.instituteId !== instituteId) {
      throw new ForbiddenException('Cannot modify a rule from another institute');
    }
    if (dto.templateId) {
      await this.assertTemplateInInstitute(dto.templateId, instituteId);
    }
    return this.prisma.automationRule.update({
      where: { id },
      data: dto,
      include: { template: { select: { id: true, name: true } } },
    });
  }

  async remove(id: string, instituteId: string) {
    const rule = await this.prisma.automationRule.findUnique({ where: { id } });
    if (!rule) throw new NotFoundException('Automation rule not found');
    if (rule.instituteId !== instituteId) {
      throw new ForbiddenException('Cannot delete a rule from another institute');
    }
    await this.prisma.automationRule.delete({ where: { id } });
    return { message: 'Automation rule deleted' };
  }
}
