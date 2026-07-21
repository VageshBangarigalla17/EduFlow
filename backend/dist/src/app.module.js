"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AppModule = void 0;
const common_1 = require("@nestjs/common");
const core_1 = require("@nestjs/core");
const config_1 = require("@nestjs/config");
const prisma_module_1 = require("./prisma/prisma.module");
const common_module_1 = require("./common/common.module");
const auth_module_1 = require("./auth/auth.module");
const users_module_1 = require("./users/users.module");
const institutes_module_1 = require("./institutes/institutes.module");
const leads_module_1 = require("./leads/leads.module");
const students_module_1 = require("./students/students.module");
const fees_module_1 = require("./fees/fees.module");
const tasks_module_1 = require("./tasks/tasks.module");
const templates_module_1 = require("./templates/templates.module");
const automations_module_1 = require("./automations/automations.module");
const communications_module_1 = require("./communications/communications.module");
const batches_module_1 = require("./batches/batches.module");
const dashboard_module_1 = require("./dashboard/dashboard.module");
const cron_module_1 = require("./cron/cron.module");
const jwt_auth_guard_1 = require("./auth/jwt-auth.guard");
const roles_guard_1 = require("./common/guards/roles.guard");
let AppModule = class AppModule {
};
exports.AppModule = AppModule;
exports.AppModule = AppModule = __decorate([
    (0, common_1.Module)({
        imports: [
            config_1.ConfigModule.forRoot({ isGlobal: true }),
            prisma_module_1.PrismaModule,
            common_module_1.CommonModule,
            auth_module_1.AuthModule,
            users_module_1.UsersModule,
            institutes_module_1.InstitutesModule,
            leads_module_1.LeadsModule,
            students_module_1.StudentsModule,
            fees_module_1.FeesModule,
            tasks_module_1.TasksModule,
            templates_module_1.TemplatesModule,
            automations_module_1.AutomationsModule,
            communications_module_1.CommunicationsModule,
            batches_module_1.BatchesModule,
            dashboard_module_1.DashboardModule,
            cron_module_1.CronModule,
        ],
        providers: [
            { provide: core_1.APP_GUARD, useClass: jwt_auth_guard_1.JwtAuthGuard },
            { provide: core_1.APP_GUARD, useClass: roles_guard_1.RolesGuard },
        ],
    })
], AppModule);
//# sourceMappingURL=app.module.js.map