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
exports.FeesService = exports.MarkAsPaidDto = exports.CreateFeeRecordDto = void 0;
const common_1 = require("@nestjs/common");
const client_1 = require("@prisma/client");
const prisma_service_1 = require("../prisma/prisma.service");
const communications_service_1 = require("../communications/communications.service");
class CreateFeeRecordDto {
    studentId;
    month;
    year;
    amountDue;
    dueDate;
}
exports.CreateFeeRecordDto = CreateFeeRecordDto;
class MarkAsPaidDto {
    amount;
    paymentMethod;
    reference;
    notes;
}
exports.MarkAsPaidDto = MarkAsPaidDto;
let FeesService = class FeesService {
    prisma;
    comms;
    constructor(prisma, comms) {
        this.prisma = prisma;
        this.comms = comms;
    }
    async createFeeRecord(dto) {
        const student = await this.prisma.student.findUnique({ where: { id: dto.studentId } });
        if (!student)
            throw new common_1.NotFoundException('Student not found');
        return this.prisma.feeRecord.create({
            data: {
                studentId: dto.studentId,
                month: dto.month,
                year: dto.year,
                amountDue: dto.amountDue,
                dueDate: new Date(dto.dueDate),
                status: client_1.FeeStatus.PENDING,
            },
        });
    }
    async markAsPaid(feeRecordId, dto) {
        const record = await this.prisma.feeRecord.findUnique({
            where: { id: feeRecordId },
            include: { student: true },
        });
        if (!record)
            throw new common_1.NotFoundException('Fee record not found');
        const totalPaid = record.amountPaid + dto.amount;
        const newStatus = totalPaid >= record.amountDue + record.lateFeeAmount
            ? client_1.FeeStatus.PAID
            : client_1.FeeStatus.PENDING;
        await this.prisma.feePayment.create({
            data: {
                feeRecordId,
                amount: dto.amount,
                paymentMethod: dto.paymentMethod,
                reference: dto.reference,
                notes: dto.notes,
            },
        });
        return this.prisma.feeRecord.update({
            where: { id: feeRecordId },
            data: {
                amountPaid: totalPaid,
                status: newStatus,
                paidAt: newStatus === client_1.FeeStatus.PAID ? new Date() : null,
            },
        });
    }
    async getStudentFees(studentId) {
        return this.prisma.feeRecord.findMany({
            where: { studentId },
            include: { payments: true },
            orderBy: [{ year: 'desc' }, { month: 'desc' }],
        });
    }
    async getOverdueByInstitute(instituteId) {
        return this.prisma.feeRecord.findMany({
            where: {
                status: { in: [client_1.FeeStatus.OVERDUE, client_1.FeeStatus.PENDING] },
                dueDate: { lt: new Date() },
                student: { instituteId },
            },
            include: {
                student: {
                    select: { id: true, firstName: true, lastName: true, phone: true, parentPhone: true },
                },
                payments: true,
            },
            orderBy: { dueDate: 'asc' },
        });
    }
    async processDailyFeeReminders(instituteId) {
        const now = new Date();
        const processed = { reminded: 0, markedOverdue: 0, tasksCreated: 0 };
        const pendingFees = await this.prisma.feeRecord.findMany({
            where: {
                status: { in: [client_1.FeeStatus.PENDING, client_1.FeeStatus.OVERDUE] },
                student: { instituteId, status: 'ACTIVE' },
            },
            include: {
                student: {
                    select: { id: true, firstName: true, phone: true, parentPhone: true, instituteId: true },
                },
            },
        });
        for (const fee of pendingFees) {
            const daysUntilDue = Math.ceil((fee.dueDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
            const daysOverdue = -daysUntilDue;
            const contactPhone = fee.student.parentPhone || fee.student.phone;
            const context = {
                studentId: fee.student.id,
                phone: contactPhone,
                name: fee.student.firstName,
                fee_amount: `₹${fee.amountDue}`,
                due_date: fee.dueDate.toDateString(),
            };
            if (daysUntilDue === 3) {
                await this.comms.triggerAutomation('FEE_DUE_3_DAYS', fee.student.instituteId, context);
                processed.reminded++;
            }
            else if (daysUntilDue === 1) {
                await this.comms.triggerAutomation('FEE_DUE_1_DAY', fee.student.instituteId, context);
                processed.reminded++;
            }
            else if (daysOverdue === 2) {
                await this.prisma.feeRecord.update({
                    where: { id: fee.id },
                    data: { status: client_1.FeeStatus.OVERDUE, lateFeeAmount: 100 },
                });
                await this.comms.triggerAutomation('FEE_OVERDUE_2_DAYS', fee.student.instituteId, context);
                processed.markedOverdue++;
            }
            else if (daysOverdue === 5) {
                await this.comms.triggerAutomation('FEE_OVERDUE_5_DAYS', fee.student.instituteId, context);
                const admins = await this.prisma.user.findMany({
                    where: { instituteId: fee.student.instituteId, role: { in: ['INSTITUTE_ADMIN', 'TEACHER'] } },
                    take: 1,
                });
                if (admins.length) {
                    await this.prisma.task.create({
                        data: {
                            instituteId: fee.student.instituteId,
                            assignedToId: admins[0].id,
                            createdById: admins[0].id,
                            studentId: fee.student.id,
                            title: `URGENT: Call ${fee.student.firstName}'s parent — Fee overdue 5 days`,
                            description: `Fee of ₹${fee.amountDue} is now 5 days overdue. Immediate follow-up required.`,
                            priority: 'HIGH',
                        },
                    });
                    processed.tasksCreated++;
                }
            }
        }
        return processed;
    }
};
exports.FeesService = FeesService;
exports.FeesService = FeesService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        communications_service_1.CommunicationsService])
], FeesService);
//# sourceMappingURL=fees.service.js.map