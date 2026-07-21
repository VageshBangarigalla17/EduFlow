import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  Param,
  Query,
} from '@nestjs/common';
import { LeadStage, Role } from '@prisma/client';
import { LeadsService, CreateLeadDto, UpdateLeadStageDto, SetDemoResultDto } from './leads.service';
import { Public } from '../common/decorators/public.decorator';
import { Roles } from '../common/decorators/roles.decorator';
import { CurrentUser } from '../common/decorators/current-user.decorator';

@Controller('leads')
export class LeadsController {
  constructor(private leadsService: LeadsService) {}

  // Public endpoint for the website demo feedback form
  @Public()
  @Post('demo-feedback')
  createFromDemoForm(@Body() body: { firstName: string; phone: string; rating: number; instituteId?: string }) {
    return this.leadsService.createFromDemoForm(body);
  }

  @Post()
  @Roles(Role.MASTER_ADMIN, Role.INSTITUTE_ADMIN, Role.TEACHER)
  create(@Body() dto: CreateLeadDto, @CurrentUser() user: any) {
    return this.leadsService.create({ ...dto, instituteId: dto.instituteId || user.instituteId });
  }

  @Get()
  @Roles(Role.MASTER_ADMIN, Role.INSTITUTE_ADMIN, Role.TEACHER)
  findAll(@CurrentUser() user: any, @Query('stage') stage?: LeadStage) {
    return this.leadsService.findAll(user.instituteId, stage);
  }

  @Get(':id')
  @Roles(Role.MASTER_ADMIN, Role.INSTITUTE_ADMIN, Role.TEACHER)
  findOne(@Param('id') id: string) {
    return this.leadsService.findOne(id);
  }

  @Patch(':id/stage')
  @Roles(Role.MASTER_ADMIN, Role.INSTITUTE_ADMIN, Role.TEACHER)
  updateStage(
    @Param('id') id: string,
    @Body() dto: UpdateLeadStageDto,
    @CurrentUser() user: any,
  ) {
    return this.leadsService.updateStage(id, dto, user.id);
  }

  @Patch(':id/schedule-demo')
  @Roles(Role.MASTER_ADMIN, Role.INSTITUTE_ADMIN, Role.TEACHER)
  scheduleDemo(
    @Param('id') id: string,
    @Body() body: { scheduledAt: string },
    @CurrentUser() user: any,
  ) {
    return this.leadsService.scheduleDemo(id, body.scheduledAt, user.id);
  }

  @Patch(':id/demo-result')
  @Roles(Role.MASTER_ADMIN, Role.INSTITUTE_ADMIN, Role.TEACHER)
  setDemoResult(
    @Param('id') id: string,
    @Body() dto: SetDemoResultDto,
    @CurrentUser() user: any,
  ) {
    return this.leadsService.setDemoResult(id, dto, user.id);
  }
}
