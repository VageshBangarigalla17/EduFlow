import {
  Controller,
  Post,
  Get,
  Patch,
  Body,
  Param,
  Request,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { Role } from '@prisma/client';
import { AuthService } from './auth.service';
import {
  LoginDto,
  RegisterDto,
  RegisterViaInviteDto,
  ChangePasswordDto,
} from './dto/auth.dto';
import { Public } from '../common/decorators/public.decorator';
import { Roles } from '../common/decorators/roles.decorator';
import { CurrentUser } from '../common/decorators/current-user.decorator';

@Controller('auth')
export class AuthController {
  constructor(private authService: AuthService) {}

  @Public()
  @Post('login')
  @HttpCode(HttpStatus.OK)
  login(@Body() dto: LoginDto) {
    return this.authService.login(dto);
  }

  @Roles(Role.MASTER_ADMIN, Role.INSTITUTE_ADMIN)
  @Post('register')
  register(@Body() dto: RegisterDto) {
    return this.authService.register(dto);
  }

  @Public()
  @Post('register/invite')
  registerViaInvite(@Body() dto: RegisterViaInviteDto) {
    return this.authService.registerViaInvite(dto);
  }

  @Roles(Role.MASTER_ADMIN, Role.INSTITUTE_ADMIN, Role.TEACHER)
  @Post('invite')
  generateInvite(
    @Body() body: { role: Role },
    @CurrentUser() user: any,
  ) {
    const instituteId = user.instituteId;
    return this.authService.generateInviteLink(instituteId, body.role);
  }

  @Get('me')
  getMe(@CurrentUser() user: any) {
    return this.authService.getMe(user.id);
  }

  @Patch('change-password')
  changePassword(@CurrentUser() user: any, @Body() dto: ChangePasswordDto) {
    return this.authService.changePassword(user.id, dto);
  }
}
