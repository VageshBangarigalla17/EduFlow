import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import {
  IsEmail,
  IsNotEmpty,
  IsOptional,
  IsString,
  ValidateIf,
} from 'class-validator';
import { PrismaService } from '../prisma/prisma.service';

export class CreateInstituteDto {
  @IsString()
  @IsNotEmpty()
  name: string;

  @IsString()
  @IsNotEmpty()
  subdomain: string;

  @IsOptional()
  @IsString()
  address?: string;

  @IsOptional()
  @IsString()
  phone?: string;

  @ValidateIf((o: CreateInstituteDto) => o.email !== undefined && o.email !== '')
  @IsEmail()
  email?: string;

  @IsOptional()
  @IsString()
  logoUrl?: string;
}

export class UpdateInstituteDto {
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  name?: string;

  @IsOptional()
  @IsString()
  address?: string;

  @IsOptional()
  @IsString()
  phone?: string;

  @ValidateIf((o: UpdateInstituteDto) => o.email !== undefined && o.email !== '')
  @IsEmail()
  email?: string;

  @IsOptional()
  @IsString()
  logoUrl?: string;
}

@Injectable()
export class InstitutesService {
  constructor(private prisma: PrismaService) {}

  async findAll() {
    return this.prisma.institute.findMany({
      orderBy: { createdAt: 'desc' },
      include: { _count: { select: { users: true, students: true, leads: true } } },
    });
  }

  async findById(id: string) {
    if (!id) throw new BadRequestException('No institute associated with this account');
    const institute = await this.prisma.institute.findUnique({ where: { id } });
    if (!institute) throw new NotFoundException('Institute not found');
    return institute;
  }

  async create(dto: CreateInstituteDto) {
    const existing = await this.prisma.institute.findUnique({
      where: { subdomain: dto.subdomain },
    });
    if (existing) throw new BadRequestException('Subdomain already in use');
    return this.prisma.institute.create({ data: dto });
  }

  async update(id: string, dto: UpdateInstituteDto) {
    await this.findById(id);
    return this.prisma.institute.update({ where: { id }, data: dto });
  }
}
