import { Module } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { ConfigModule } from '@nestjs/config';
import { PrismaModule } from './prisma/prisma.module';
import { CommonModule } from './common/common.module';
import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';
import { InstitutesModule } from './institutes/institutes.module';
import { LeadsModule } from './leads/leads.module';
import { StudentsModule } from './students/students.module';
import { FeesModule } from './fees/fees.module';
import { TasksModule } from './tasks/tasks.module';
import { TemplatesModule } from './templates/templates.module';
import { AutomationsModule } from './automations/automations.module';
import { CommunicationsModule } from './communications/communications.module';
import { BatchesModule } from './batches/batches.module';
import { DashboardModule } from './dashboard/dashboard.module';
import { CronModule } from './cron/cron.module';
import { JwtAuthGuard } from './auth/jwt-auth.guard';
import { RolesGuard } from './common/guards/roles.guard';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    PrismaModule,
    CommonModule,
    AuthModule,
    UsersModule,
    InstitutesModule,
    LeadsModule,
    StudentsModule,
    FeesModule,
    TasksModule,
    TemplatesModule,
    AutomationsModule,
    CommunicationsModule,
    BatchesModule,
    DashboardModule,
    CronModule,
  ],
  providers: [
    // Apply JWT guard globally — use @Public() to bypass
    { provide: APP_GUARD, useClass: JwtAuthGuard },
    // Apply roles guard globally — use @Roles() to restrict
    { provide: APP_GUARD, useClass: RolesGuard },
  ],
})
export class AppModule {}
