import {
  Injectable,
  UnauthorizedException,
  BadRequestException,
  ForbiddenException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { Role } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import {
  LoginDto,
  RegisterDto,
  RegisterViaInviteDto,
  ChangePasswordDto,
} from './dto/auth.dto';

@Injectable()
export class AuthService {
  constructor(
    private prisma: PrismaService,
    private jwtService: JwtService,
  ) {}

  // ----- LOGIN -----
  async login(dto: LoginDto) {
    const user = await this.prisma.user.findUnique({ where: { email: dto.email } });
    if (!user) throw new UnauthorizedException('Invalid credentials');
    if (!user.isActive) throw new ForbiddenException('Account is inactive');

    const passwordMatch = await bcrypt.compare(dto.password, user.password);
    if (!passwordMatch) throw new UnauthorizedException('Invalid credentials');

    const token = this.signToken(user.id, user.email, user.role, user.instituteId);
    return {
      accessToken: token,
      user: {
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        role: user.role,
        instituteId: user.instituteId,
      },
    };
  }

  // ----- REGISTER (Admin creates user) -----
  async register(dto: RegisterDto) {
    const existing = await this.prisma.user.findUnique({ where: { email: dto.email } });
    if (existing) throw new BadRequestException('Email already in use');

    const hashed = await bcrypt.hash(dto.password, 12);
    const user = await this.prisma.user.create({
      data: {
        email: dto.email,
        password: hashed,
        firstName: dto.firstName,
        lastName: dto.lastName,
        phone: dto.phone,
        role: dto.role,
        instituteId: dto.instituteId,
      },
    });

    return { message: 'User created successfully', userId: user.id };
  }

  // ----- REGISTER VIA INVITE LINK -----
  async registerViaInvite(dto: RegisterViaInviteDto) {
    const invite = await this.prisma.inviteToken.findUnique({
      where: { token: dto.token },
    });

    if (!invite) throw new BadRequestException('Invalid or expired invite link');
    if (invite.usedAt) throw new BadRequestException('Invite link has already been used');
    if (invite.expiresAt < new Date()) throw new BadRequestException('Invite link has expired');

    const existing = await this.prisma.user.findUnique({ where: { email: dto.email } });
    if (existing) throw new BadRequestException('Email already in use');

    const hashed = await bcrypt.hash(dto.password, 12);
    const user = await this.prisma.user.create({
      data: {
        email: dto.email,
        password: hashed,
        firstName: dto.firstName,
        lastName: dto.lastName,
        phone: dto.phone,
        role: invite.role,
        instituteId: invite.instituteId,
      },
    });

    // Mark invite as used
    await this.prisma.inviteToken.update({
      where: { id: invite.id },
      data: { usedAt: new Date() },
    });

    const token = this.signToken(user.id, user.email, user.role, user.instituteId);
    return {
      accessToken: token,
      user: {
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        role: user.role,
        instituteId: user.instituteId,
      },
    };
  }

  // ----- GENERATE INVITE LINK -----
  async generateInviteLink(instituteId: string, role: Role) {
    const allowedRoles: Role[] = [Role.TEACHER, Role.STUDENT, Role.PARENT, Role.INSTITUTE_ADMIN];
    if (!allowedRoles.includes(role)) {
      throw new BadRequestException(`Cannot generate invite for role: ${role}`);
    }

    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 7); // 7-day expiry

    const invite = await this.prisma.inviteToken.create({
      data: { role, instituteId, expiresAt },
    });

    return {
      token: invite.token,
      inviteUrl: `${process.env.FRONTEND_URL || 'http://localhost:3000'}/invite/${invite.token}`,
      expiresAt: invite.expiresAt,
      role: invite.role,
    };
  }

  // ----- GET CURRENT USER -----
  async getMe(userId: string) {
    return this.prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        phone: true,
        role: true,
        isActive: true,
        instituteId: true,
        createdAt: true,
        institute: {
          select: { id: true, name: true, subdomain: true, logoUrl: true },
        },
      },
    });
  }

  // ----- CHANGE PASSWORD -----
  async changePassword(userId: string, dto: ChangePasswordDto) {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user) throw new UnauthorizedException();

    const match = await bcrypt.compare(dto.currentPassword, user.password);
    if (!match) throw new UnauthorizedException('Current password is incorrect');

    const hashed = await bcrypt.hash(dto.newPassword, 12);
    await this.prisma.user.update({
      where: { id: userId },
      data: { password: hashed },
    });

    return { message: 'Password changed successfully' };
  }

  // ----- HELPERS -----
  private signToken(id: string, email: string, role: string, instituteId: string | null) {
    return this.jwtService.sign({
      sub: id,
      email,
      role,
      instituteId,
    });
  }
}
