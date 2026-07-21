import { Controller, Get, Post, Patch, Body, Param, Query } from '@nestjs/common';
import { Role } from '@prisma/client';
import { FeesService, CreateFeeRecordDto, MarkAsPaidDto } from './fees.service';
import { Roles } from '../common/decorators/roles.decorator';
import { CurrentUser } from '../common/decorators/current-user.decorator';

@Controller('fees')
export class FeesController {
  constructor(private feesService: FeesService) {}

  @Post()
  @Roles(Role.MASTER_ADMIN, Role.INSTITUTE_ADMIN)
  create(@Body() dto: CreateFeeRecordDto) {
    return this.feesService.createFeeRecord(dto);
  }

  @Get('overdue')
  @Roles(Role.MASTER_ADMIN, Role.INSTITUTE_ADMIN, Role.TEACHER)
  getOverdue(@CurrentUser() user: any) {
    return this.feesService.getOverdueByInstitute(user.instituteId);
  }

  @Get('student/:studentId')
  @Roles(Role.MASTER_ADMIN, Role.INSTITUTE_ADMIN, Role.TEACHER)
  getStudentFees(@Param('studentId') studentId: string) {
    return this.feesService.getStudentFees(studentId);
  }

  @Patch(':id/pay')
  @Roles(Role.MASTER_ADMIN, Role.INSTITUTE_ADMIN, Role.TEACHER)
  markAsPaid(@Param('id') id: string, @Body() dto: MarkAsPaidDto) {
    return this.feesService.markAsPaid(id, dto);
  }
}
