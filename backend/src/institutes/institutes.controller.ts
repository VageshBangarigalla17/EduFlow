import { Controller, Get, Post, Patch, Body, Param } from '@nestjs/common';
import { Role } from '@prisma/client';
import {
  InstitutesService,
  CreateInstituteDto,
  UpdateInstituteDto,
} from './institutes.service';
import { Roles } from '../common/decorators/roles.decorator';
import { CurrentUser } from '../common/decorators/current-user.decorator';

@Controller('institutes')
export class InstitutesController {
  constructor(private institutesService: InstitutesService) {}

  // Current user's own institute (settings screen)
  @Get('me')
  @Roles(Role.MASTER_ADMIN, Role.INSTITUTE_ADMIN, Role.TEACHER)
  getMine(@CurrentUser() user: any) {
    return this.institutesService.findById(user.instituteId);
  }

  @Patch('me')
  @Roles(Role.MASTER_ADMIN, Role.INSTITUTE_ADMIN)
  updateMine(@Body() dto: UpdateInstituteDto, @CurrentUser() user: any) {
    return this.institutesService.update(user.instituteId, dto);
  }

  // Master-admin tenant management
  @Get()
  @Roles(Role.MASTER_ADMIN)
  findAll() {
    return this.institutesService.findAll();
  }

  @Post()
  @Roles(Role.MASTER_ADMIN)
  create(@Body() dto: CreateInstituteDto) {
    return this.institutesService.create(dto);
  }

  @Get(':id')
  @Roles(Role.MASTER_ADMIN)
  findOne(@Param('id') id: string) {
    return this.institutesService.findById(id);
  }

  @Patch(':id')
  @Roles(Role.MASTER_ADMIN)
  update(@Param('id') id: string, @Body() dto: UpdateInstituteDto) {
    return this.institutesService.update(id, dto);
  }
}
