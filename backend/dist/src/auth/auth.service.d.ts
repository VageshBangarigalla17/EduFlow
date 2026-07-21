import { JwtService } from '@nestjs/jwt';
import { Role } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { LoginDto, RegisterDto, RegisterViaInviteDto, ChangePasswordDto } from './dto/auth.dto';
export declare class AuthService {
    private prisma;
    private jwtService;
    constructor(prisma: PrismaService, jwtService: JwtService);
    login(dto: LoginDto): Promise<{
        accessToken: string;
        user: {
            id: string;
            email: string;
            firstName: string;
            lastName: string;
            role: import("@prisma/client").$Enums.Role;
            instituteId: string | null;
        };
    }>;
    register(dto: RegisterDto): Promise<{
        message: string;
        userId: string;
    }>;
    registerViaInvite(dto: RegisterViaInviteDto): Promise<{
        accessToken: string;
        user: {
            id: string;
            email: string;
            firstName: string;
            lastName: string;
            role: import("@prisma/client").$Enums.Role;
            instituteId: string | null;
        };
    }>;
    generateInviteLink(instituteId: string, role: Role): Promise<{
        token: string;
        inviteUrl: string;
        expiresAt: Date;
        role: import("@prisma/client").$Enums.Role;
    }>;
    getMe(userId: string): Promise<{
        institute: {
            id: string;
            name: string;
            subdomain: string;
            logoUrl: string | null;
        } | null;
        email: string;
        firstName: string;
        lastName: string;
        phone: string | null;
        role: import("@prisma/client").$Enums.Role;
        instituteId: string | null;
        id: string;
        isActive: boolean;
        createdAt: Date;
    } | null>;
    changePassword(userId: string, dto: ChangePasswordDto): Promise<{
        message: string;
    }>;
    private signToken;
}
