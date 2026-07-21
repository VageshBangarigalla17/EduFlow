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
exports.StudentsService = exports.CreateStudentDto = void 0;
const common_1 = require("@nestjs/common");
const client_1 = require("@prisma/client");
const prisma_service_1 = require("../prisma/prisma.service");
const communications_service_1 = require("../communications/communications.service");
class CreateStudentDto {
    leadId;
    firstName;
    lastName;
    phone;
    email;
    parentName;
    parentPhone;
    monthlyFee;
    batchId;
    notes;
}
exports.CreateStudentDto = CreateStudentDto;
let StudentsService = class StudentsService {
    prisma;
    comms;
    constructor(prisma, comms) {
        this.prisma = prisma;
        this.comms = comms;
    }
    async create(dto, instituteId) {
        const student = await this.prisma.student.create({
            data: { ...dto, instituteId },
        });
        if (dto.leadId) {
            await this.prisma.lead.update({
                where: { id: dto.leadId },
                data: { isConverted: true, stage: 'ENROLLED' },
            });
            await this.prisma.leadActivity.create({
                data: {
                    leadId: dto.leadId,
                    type: client_1.ActivityType.CONVERTED_TO_STUDENT,
                    description: `Converted to student with ID: ${student.id}`,
                },
            });
        }
        return student;
    }
    async findAll(instituteId, status) {
        return this.prisma.student.findMany({
            where: { instituteId, ...(status ? { status } : {}) },
            include: {
                batch: { select: { id: true, name: true } },
                _count: { select: { feeRecords: true, tasks: true } },
            },
            orderBy: { enrolledAt: 'desc' },
        });
    }
    async findOne(id) {
        const student = await this.prisma.student.findUnique({
            where: { id },
            include: {
                batch: true,
                feeRecords: { orderBy: { dueDate: 'desc' }, take: 12 },
                activities: { orderBy: { createdAt: 'desc' }, take: 20 },
                communicationLogs: { orderBy: { sentAt: 'desc' }, take: 20 },
                tasks: { where: { status: { not: 'DONE' } }, orderBy: { dueAt: 'asc' } },
            },
        });
        if (!student)
            throw new common_1.NotFoundException('Student not found');
        return student;
    }
    async markChurned(id, userId) {
        const student = await this.prisma.student.findUnique({ where: { id } });
        if (!student)
            throw new common_1.NotFoundException('Student not found');
        const updated = await this.prisma.student.update({
            where: { id },
            data: { status: client_1.StudentStatus.CHURNED, churnedAt: new Date() },
        });
        await this.prisma.studentActivity.create({
            data: {
                studentId: id,
                type: client_1.ActivityType.STATUS_CHANGED,
                description: `Student marked as Churned`,
                metadata: { byUserId: userId },
            },
        });
        await this.comms.triggerAutomation(client_1.AutomationTrigger.STUDENT_CHURNED, student.instituteId, { studentId: id, phone: student.parentPhone || student.phone, name: student.firstName });
        return updated;
    }
    async update(id, data) {
        const student = await this.prisma.student.findUnique({ where: { id } });
        if (!student)
            throw new common_1.NotFoundException('Student not found');
        return this.prisma.student.update({ where: { id }, data });
    }
    async getOverdueCount(instituteId) {
        return this.prisma.feeRecord.count({
            where: { student: { instituteId }, status: 'OVERDUE' },
        });
    }
};
exports.StudentsService = StudentsService;
exports.StudentsService = StudentsService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        communications_service_1.CommunicationsService])
], StudentsService);
//# sourceMappingURL=students.service.js.map