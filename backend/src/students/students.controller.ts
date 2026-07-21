import { Controller, Get, Post, Patch, Body, Param, Query } from '@nestjs/common';
import { Role, StudentStatus } from '@prisma/client';
import { StudentsService, CreateStudentDto } from './students.service';
import { Roles } from '../common/decorators/roles.decorator';
import { CurrentUser } from '../common/decorators/current-user.decorator';

@Controller('students')
export class StudentsController {
  constructor(private studentsService: StudentsService) {}

  @Post()
  @Roles(Role.MASTER_ADMIN, Role.INSTITUTE_ADMIN, Role.TEACHER)
  create(@Body() dto: CreateStudentDto, @CurrentUser() user: any) {
    return this.studentsService.create(dto, user.instituteId);
  }

  @Get()
  @Roles(Role.MASTER_ADMIN, Role.INSTITUTE_ADMIN, Role.TEACHER)
  findAll(@CurrentUser() user: any, @Query('status') status?: StudentStatus) {
    return this.studentsService.findAll(user.instituteId, status);
  }

  @Get(':id')
  @Roles(Role.MASTER_ADMIN, Role.INSTITUTE_ADMIN, Role.TEACHER)
  findOne(@Param('id') id: string) {
    return this.studentsService.findOne(id);
  }

  @Patch(':id')
  @Roles(Role.MASTER_ADMIN, Role.INSTITUTE_ADMIN, Role.TEACHER)
  update(@Param('id') id: string, @Body() dto: Partial<CreateStudentDto>) {
    return this.studentsService.update(id, dto);
  }

  @Patch(':id/churn')
  @Roles(Role.MASTER_ADMIN, Role.INSTITUTE_ADMIN, Role.TEACHER)
  markChurned(@Param('id') id: string, @CurrentUser() user: any) {
    return this.studentsService.markChurned(id, user.id);
  }
}
