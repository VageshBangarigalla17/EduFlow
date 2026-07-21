import { Controller, Get, Post, Patch, Delete, Body, Param } from '@nestjs/common';
import { Role } from '@prisma/client';
import { TemplatesService } from './templates.service';
import { Roles } from '../common/decorators/roles.decorator';
import { CurrentUser } from '../common/decorators/current-user.decorator';

@Controller('templates')
export class TemplatesController {
  constructor(private templatesService: TemplatesService) {}

  @Get()
  @Roles(Role.MASTER_ADMIN, Role.INSTITUTE_ADMIN, Role.TEACHER)
  findAll(@CurrentUser() user: any) {
    return this.templatesService.findAll(user.instituteId);
  }

  @Post()
  @Roles(Role.MASTER_ADMIN, Role.INSTITUTE_ADMIN)
  create(@Body() body: any, @CurrentUser() user: any) {
    return this.templatesService.create(body, user.instituteId);
  }

  @Patch(':id')
  @Roles(Role.MASTER_ADMIN, Role.INSTITUTE_ADMIN)
  update(@Param('id') id: string, @Body() body: any) {
    return this.templatesService.update(id, body);
  }

  @Delete(':id')
  @Roles(Role.MASTER_ADMIN, Role.INSTITUTE_ADMIN)
  remove(@Param('id') id: string) {
    return this.templatesService.remove(id);
  }
}
