import { Role } from '@prisma/client';
import { AuthService } from './auth.service';
import { LoginDto, RegisterDto, RegisterViaInviteDto, ChangePasswordDto } from './dto/auth.dto';
export declare class AuthController {
    private authService;
    constructor(authService: AuthService);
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
    generateInvite(body: {
        role: Role;
    }, user: any): Promise<{
        token: string;
        inviteUrl: string;
        expiresAt: Date;
        role: import("@prisma/client").$Enums.Role;
    }>;
    getMe(user: any): Promise<{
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
    changePassword(user: any, dto: ChangePasswordDto): Promise<{
        message: string;
    }>;
}
