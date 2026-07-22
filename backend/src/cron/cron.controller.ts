import { Controller, Post, HttpCode, HttpStatus } from '@nestjs/common';
import { Role } from '@prisma/client';
import { CronService } from './cron.service';
import { Roles } from '../common/decorators/roles.decorator';

@Controller('cron')
export class CronController {
  constructor(private cronService: CronService) {}

  // Manual triggers for testing the scheduled jobs on demand.
  @Roles(Role.MASTER_ADMIN, Role.INSTITUTE_ADMIN)
  @Post('fee-reminders')
  @HttpCode(HttpStatus.OK)
  async runFeeReminders() {
    await this.cronService.runDailyFeeReminders();
    return { message: 'Daily fee reminders executed' };
  }

  @Roles(Role.MASTER_ADMIN, Role.INSTITUTE_ADMIN)
  @Post('win-back')
  @HttpCode(HttpStatus.OK)
  async runWinBack() {
    await this.cronService.runWinBackSequences();
    return { message: 'Win-back sequences executed' };
  }
}
