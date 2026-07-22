import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  Param,
} from '@nestjs/common';
import { Role } from '@prisma/client';
import {
  AutomationsService,
  CreateAutomationRuleDto,
  UpdateAutomationRuleDto,
} from './automations.service';
import { Roles } from '../common/decorators/roles.decorator';
import { CurrentUser } from '../common/decorators/current-user.decorator';

@Controller('automations')
export class AutomationsController {
  constructor(private automationsService: AutomationsService) {}

  @Get('triggers')
  @Roles(Role.MASTER_ADMIN, Role.INSTITUTE_ADMIN, Role.TEACHER)
  getTriggers() {
    return this.automationsService.getTriggers();
  }

  @Get()
  @Roles(Role.MASTER_ADMIN, Role.INSTITUTE_ADMIN, Role.TEACHER)
  findAll(@CurrentUser() user: any) {
    return this.automationsService.findAll(user.instituteId);
  }

  @Post()
  @Roles(Role.MASTER_ADMIN, Role.INSTITUTE_ADMIN)
  create(@Body() dto: CreateAutomationRuleDto, @CurrentUser() user: any) {
    return this.automationsService.create(dto, user.instituteId);
  }

  @Patch(':id')
  @Roles(Role.MASTER_ADMIN, Role.INSTITUTE_ADMIN)
  update(
    @Param('id') id: string,
    @Body() dto: UpdateAutomationRuleDto,
    @CurrentUser() user: any,
  ) {
    return this.automationsService.update(id, dto, user.instituteId);
  }

  @Delete(':id')
  @Roles(Role.MASTER_ADMIN, Role.INSTITUTE_ADMIN)
  remove(@Param('id') id: string, @CurrentUser() user: any) {
    return this.automationsService.remove(id, user.instituteId);
  }
}
