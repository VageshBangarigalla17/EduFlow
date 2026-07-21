import { Controller, Get, Post, Patch, Body, Param, Query } from '@nestjs/common';
import { Role, TaskStatus, TaskPriority } from '@prisma/client';
import { TasksService } from './tasks.service';
import { Roles } from '../common/decorators/roles.decorator';
import { CurrentUser } from '../common/decorators/current-user.decorator';

@Controller('tasks')
export class TasksController {
  constructor(private tasksService: TasksService) {}

  @Get()
  @Roles(Role.MASTER_ADMIN, Role.INSTITUTE_ADMIN, Role.TEACHER)
  findAll(
    @CurrentUser() user: any,
    @Query('status') status?: TaskStatus,
    @Query('priority') priority?: TaskPriority,
  ) {
    return this.tasksService.findAll(user.instituteId, status, priority);
  }

  @Post()
  @Roles(Role.MASTER_ADMIN, Role.INSTITUTE_ADMIN, Role.TEACHER)
  create(@Body() body: any, @CurrentUser() user: any) {
    return this.tasksService.create({
      ...body,
      instituteId: user.instituteId,
      createdById: user.id,
    });
  }

  @Patch(':id')
  @Roles(Role.MASTER_ADMIN, Role.INSTITUTE_ADMIN, Role.TEACHER)
  update(@Param('id') id: string, @Body() body: any) {
    return this.tasksService.update(id, body);
  }
}
