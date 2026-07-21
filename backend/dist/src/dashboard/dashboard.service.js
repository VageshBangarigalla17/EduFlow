"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.DashboardService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
let DashboardService = class DashboardService {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    async getDailyMetrics(instituteId) {
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const tomorrow = new Date(today);
        tomorrow.setDate(tomorrow.getDate() + 1);
        const [demosToday, overdueFeesCount, pendingTasksCount, highPriorityTasksCount, activeStudents, newLeadsToday, recentTasks,] = await Promise.all([
            this.prisma.lead.count({
                where: {
                    instituteId,
                    demoScheduledAt: { gte: today, lt: tomorrow },
                },
            }),
            this.prisma.feeRecord.count({
                where: { status: 'OVERDUE', student: { instituteId } },
            }),
            this.prisma.task.count({
                where: { instituteId, status: { in: ['PENDING', 'IN_PROGRESS'] } },
            }),
            this.prisma.task.count({
                where: { instituteId, priority: 'HIGH', status: { not: 'DONE' } },
            }),
            this.prisma.student.count({ where: { instituteId, status: 'ACTIVE' } }),
            this.prisma.lead.count({
                where: { instituteId, createdAt: { gte: today, lt: tomorrow } },
            }),
            this.prisma.task.findMany({
                where: { instituteId, status: { not: 'DONE' } },
                include: {
                    assignedTo: { select: { firstName: true, lastName: true } },
                    lead: { select: { firstName: true, phone: true } },
                    student: { select: { firstName: true, phone: true } },
                },
                orderBy: [{ priority: 'asc' }, { dueAt: 'asc' }],
                take: 10,
            }),
        ]);
        return {
            demosToday,
            overdueFeesCount,
            pendingTasksCount,
            highPriorityTasksCount,
            activeStudents,
            newLeadsToday,
            recentTasks,
        };
    }
};
exports.DashboardService = DashboardService;
exports.DashboardService = DashboardService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], DashboardService);
//# sourceMappingURL=dashboard.service.js.map