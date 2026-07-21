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
exports.CronService = void 0;
const common_1 = require("@nestjs/common");
const client_1 = require("@prisma/client");
const prisma_service_1 = require("../prisma/prisma.service");
const communications_service_1 = require("../communications/communications.service");
let CronService = class CronService {
    prisma;
    comms;
    constructor(prisma, comms) {
        this.prisma = prisma;
        this.comms = comms;
    }
    async runDailyFeeReminders() {
        console.log('[CRON] Running daily fee reminders...');
        const institutes = await this.prisma.institute.findMany({ where: { isActive: true } });
        for (const institute of institutes) {
            await this.processFeeRemindersForInstitute(institute.id);
        }
        console.log('[CRON] Fee reminders complete.');
    }
    async runWinBackSequences() {
        console.log('[CRON] Running win-back sequences...');
        const now = new Date();
        const churnedStudents = await this.prisma.student.findMany({
            where: { status: 'CHURNED', churnedAt: { not: null } },
        });
        for (const student of churnedStudents) {
            if (!student.churnedAt)
                continue;
            const daysSinceChurn = Math.floor((now.getTime() - student.churnedAt.getTime()) / (1000 * 60 * 60 * 24));
            const contact = student.parentPhone || student.phone;
            const context = { studentId: student.id, phone: contact, name: student.firstName };
            const winBackKey = daysSinceChurn === 7 ? client_1.AutomationTrigger.WINBACK_D7 : client_1.AutomationTrigger.WINBACK_D14;
            if (daysSinceChurn === 7) {
                const alreadySent = await this.prisma.winBackLog.findFirst({
                    where: { studentId: student.id, trigger: client_1.AutomationTrigger.WINBACK_D7 },
                });
                if (!alreadySent) {
                    await this.comms.triggerAutomation(client_1.AutomationTrigger.WINBACK_D7, student.instituteId, context);
                    await this.prisma.winBackLog.create({
                        data: { studentId: student.id, trigger: client_1.AutomationTrigger.WINBACK_D7, status: 'SENT' },
                    });
                }
            }
            else if (daysSinceChurn === 14) {
                const alreadySent = await this.prisma.winBackLog.findFirst({
                    where: { studentId: student.id, trigger: client_1.AutomationTrigger.WINBACK_D14 },
                });
                if (!alreadySent) {
                    await this.comms.triggerAutomation(client_1.AutomationTrigger.WINBACK_D14, student.instituteId, context);
                    await this.prisma.winBackLog.create({
                        data: { studentId: student.id, trigger: client_1.AutomationTrigger.WINBACK_D14, status: 'SENT' },
                    });
                    await this.prisma.student.update({
                        where: { id: student.id },
                        data: { status: 'INACTIVE' },
                    });
                }
            }
        }
        console.log('[CRON] Win-back sequences complete.');
    }
    async processFeeRemindersForInstitute(instituteId) {
        const now = new Date();
        const fees = await this.prisma.feeRecord.findMany({
            where: {
                status: { in: ['PENDING', 'OVERDUE'] },
                student: { instituteId, status: 'ACTIVE' },
            },
            include: {
                student: {
                    select: { id: true, firstName: true, phone: true, parentPhone: true, instituteId: true },
                },
            },
        });
        for (const fee of fees) {
            const msPerDay = 1000 * 60 * 60 * 24;
            const daysUntilDue = Math.ceil((fee.dueDate.getTime() - now.getTime()) / msPerDay);
            const contact = fee.student.parentPhone || fee.student.phone;
            const context = {
                studentId: fee.student.id,
                phone: contact,
                name: fee.student.firstName,
                fee_amount: `₹${fee.amountDue}`,
                due_date: fee.dueDate.toLocaleDateString('en-IN'),
            };
            if (daysUntilDue === 3) {
                await this.comms.triggerAutomation('FEE_DUE_3_DAYS', instituteId, context);
            }
            else if (daysUntilDue === 1) {
                await this.comms.triggerAutomation('FEE_DUE_1_DAY', instituteId, context);
            }
            else if (daysUntilDue === -2) {
                await this.prisma.feeRecord.update({
                    where: { id: fee.id },
                    data: { status: 'OVERDUE', lateFeeAmount: 100 },
                });
                await this.comms.triggerAutomation('FEE_OVERDUE_2_DAYS', instituteId, context);
            }
            else if (daysUntilDue === -5) {
                await this.comms.triggerAutomation('FEE_OVERDUE_5_DAYS', instituteId, context);
                const assigned = await this.prisma.user.findFirst({
                    where: { instituteId, role: { in: ['INSTITUTE_ADMIN', 'TEACHER'] }, isActive: true },
                });
                if (assigned) {
                    await this.prisma.task.create({
                        data: {
                            instituteId,
                            assignedToId: assigned.id,
                            createdById: assigned.id,
                            studentId: fee.student.id,
                            title: `URGENT: Call ${fee.student.firstName}'s parent`,
                            description: `Fee ₹${fee.amountDue} overdue by 5 days. Immediate action required.`,
                            priority: 'HIGH',
                        },
                    });
                }
            }
        }
    }
};
exports.CronService = CronService;
exports.CronService = CronService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        communications_service_1.CommunicationsService])
], CronService);
//# sourceMappingURL=cron.service.js.map