import {
  Injectable,
  BadRequestException,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { Role } from '@prisma/client';
import * as bcrypt from 'bcrypt';
import {
  IsBoolean,
  IsEmail,
  IsEnum,
  IsNotEmpty,
  IsOptional,
  IsString,
  MinLength,
} from 'class-validator';
import { PrismaService } from '../prisma/prisma.service';

// Roles an institute admin is allowed to create within their own institute.
const MANAGEABLE_ROLES: Role[] = [Role.TEACHER, Role.INSTITUTE_ADMIN];

export class CreateTeamMemberDto {
  @IsEmail()
  email: string;

  @IsString()
  @MinLength(6)
  password: string;

  @IsString()
  @IsNotEmpty()
  firstName: string;

  @IsString()
  @IsNotEmpty()
  lastName: string;

  @IsOptional()
  @IsString()
  phone?: string;

  @IsOptional()
  @IsEnum(Role)
  role?: Role;
}

export class UpdateUserStatusDto {
  @IsBoolean()
  isActive: boolean;
}

const PUBLIC_USER_SELECT = {
  id: true,
  email: true,
  firstName: true,
  lastName: true,
  phone: true,
  role: true,
  isActive: true,
  instituteId: true,
  createdAt: true,
} as const;

@Injectable()
export class UsersService {
  constructor(private prisma: PrismaService) {}

  async findAllForInstitute(instituteId: string) {
    if (!instituteId) throw new BadRequestException('No institute associated with this account');
    return this.prisma.user.findMany({
      where: { instituteId },
      select: PUBLIC_USER_SELECT,
      orderBy: { createdAt: 'desc' },
    });
  }

  async createForInstitute(dto: CreateTeamMemberDto, instituteId: string) {
    if (!instituteId) throw new BadRequestException('No institute associated with this account');

    const role = dto.role ?? Role.TEACHER;
    if (!MANAGEABLE_ROLES.includes(role)) {
      throw new BadRequestException(`Cannot create a user with role: ${role}`);
    }

    const existing = await this.prisma.user.findUnique({ where: { email: dto.email } });
    if (existing) throw new BadRequestException('Email already in use');

    const password = await bcrypt.hash(dto.password, 12);
    return this.prisma.user.create({
      data: {
        email: dto.email,
        password,
        firstName: dto.firstName,
        lastName: dto.lastName,
        phone: dto.phone,
        role,
        instituteId,
      },
      select: PUBLIC_USER_SELECT,
    });
  }

  async setActive(id: string, isActive: boolean, instituteId: string) {
    const user = await this.prisma.user.findUnique({ where: { id } });
    if (!user) throw new NotFoundException('User not found');
    if (user.instituteId !== instituteId) {
      throw new ForbiddenException('Cannot modify a user from another institute');
    }
    return this.prisma.user.update({
      where: { id },
      data: { isActive },
      select: PUBLIC_USER_SELECT,
    });
  }
}
