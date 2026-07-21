import { Module } from '@nestjs/common';
import { ScheduleModule } from '@nestjs/schedule';
import { CronService } from './cron.service';
import { CommunicationsModule } from '../communications/communications.module';

@Module({
  imports: [ScheduleModule.forRoot(), CommunicationsModule],
  providers: [CronService],
  exports: [CronService],
})
export class CronModule {}
