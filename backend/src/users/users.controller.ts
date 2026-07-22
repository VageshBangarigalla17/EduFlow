import { Controller, Get, Post, Patch, Body, Param } from '@nestjs/common';
import { Role } from '@prisma/client';
import {
  UsersService,
  CreateTeamMemberDto,
  UpdateUserStatusDto,
} from './users.service';
import { Roles } from '../common/decorators/roles.decorator';
import { CurrentUser } from '../common/decorators/current-user.decorator';

@Controller('users')
export class UsersController {
  constructor(private usersService: UsersService) {}

  @Get()
  @Roles(Role.MASTER_ADMIN, Role.INSTITUTE_ADMIN)
  findAll(@CurrentUser() user: any) {
    return this.usersService.findAllForInstitute(user.instituteId);
  }

  @Post()
  @Roles(Role.MASTER_ADMIN, Role.INSTITUTE_ADMIN)
  create(@Body() dto: CreateTeamMemberDto, @CurrentUser() user: any) {
    return this.usersService.createForInstitute(dto, user.instituteId);
  }

  @Patch(':id/status')
  @Roles(Role.MASTER_ADMIN, Role.INSTITUTE_ADMIN)
  setStatus(
    @Param('id') id: string,
    @Body() dto: UpdateUserStatusDto,
    @CurrentUser() user: any,
  ) {
    return this.usersService.setActive(id, dto.isActive, user.instituteId);
  }
}
