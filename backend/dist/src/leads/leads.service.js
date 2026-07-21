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
exports.LeadsService = exports.SetDemoResultDto = exports.UpdateLeadStageDto = exports.CreateLeadDto = void 0;
const common_1 = require("@nestjs/common");
const client_1 = require("@prisma/client");
const prisma_service_1 = require("../prisma/prisma.service");
const communications_service_1 = require("../communications/communications.service");
class CreateLeadDto {
    firstName;
    lastName;
    phone;
    email;
    source;
    notes;
    rating;
    instituteId;
    assignedToId;
}
exports.CreateLeadDto = CreateLeadDto;
class UpdateLeadStageDto {
    stage;
}
exports.UpdateLeadStageDto = UpdateLeadStageDto;
class SetDemoResultDto {
    result;
    demoScheduledAt;
}
exports.SetDemoResultDto = SetDemoResultDto;
let LeadsService = class LeadsService {
    prisma;
    comms;
    constructor(prisma, comms) {
        this.prisma = prisma;
        this.comms = comms;
    }
    async create(dto) {
        const lead = await this.prisma.lead.create({
            data: {
                ...dto,
                stage: client_1.LeadStage.NEW,
            },
        });
        await this.prisma.leadActivity.create({
            data: {
                leadId: lead.id,
                type: client_1.ActivityType.STAGE_CHANGED,
                description: `Lead created from source: ${dto.source || 'manual'}`,
            },
        });
        await this.comms.triggerAutomation(client_1.AutomationTrigger.LEAD_CAPTURED, lead.instituteId, { leadId: lead.id, phone: lead.phone, name: lead.firstName });
        return lead;
    }
    async createFromDemoForm(data) {
        if (data.rating < 4) {
            return { message: 'Thank you for your feedback!' };
        }
        return this.create({
            firstName: data.firstName,
            phone: data.phone,
            rating: data.rating,
            source: 'website_demo_form',
            instituteId: data.instituteId || await this.getDefaultInstituteId(),
        });
    }
    async findAll(instituteId, stage) {
        return this.prisma.lead.findMany({
            where: {
                instituteId,
                ...(stage ? { stage } : {}),
                isConverted: false,
            },
            include: {
                assignedTo: { select: { id: true, firstName: true, lastName: true } },
                _count: { select: { tasks: true, activities: true } },
            },
            orderBy: { createdAt: 'desc' },
        });
    }
    async findOne(id) {
        const lead = await this.prisma.lead.findUnique({
            where: { id },
            include: {
                assignedTo: { select: { id: true, firstName: true, lastName: true } },
                activities: { orderBy: { createdAt: 'desc' } },
                communicationLogs: { orderBy: { sentAt: 'desc' } },
                tasks: { orderBy: { createdAt: 'desc' } },
            },
        });
        if (!lead)
            throw new common_1.NotFoundException('Lead not found');
        return lead;
    }
    async updateStage(id, dto, userId) {
        const lead = await this.prisma.lead.findUnique({ where: { id } });
        if (!lead)
            throw new common_1.NotFoundException('Lead not found');
        const updated = await this.prisma.lead.update({
            where: { id },
            data: { stage: dto.stage },
        });
        await this.prisma.leadActivity.create({
            data: {
                leadId: id,
                type: client_1.ActivityType.STAGE_CHANGED,
                description: `Stage changed from ${lead.stage} to ${dto.stage}`,
                metadata: { from: lead.stage, to: dto.stage, byUserId: userId },
            },
        });
        return updated;
    }
    async setDemoResult(id, dto, userId) {
        const lead = await this.prisma.lead.findUnique({ where: { id } });
        if (!lead)
            throw new common_1.NotFoundException('Lead not found');
        const updated = await this.prisma.lead.update({
            where: { id },
            data: {
                demoResult: dto.result,
                demoDoneAt: new Date(),
                stage: client_1.LeadStage.DEMO_DONE,
            },
        });
        await this.prisma.leadActivity.create({
            data: {
                leadId: id,
                type: client_1.ActivityType.DEMO_RESULT_SET,
                description: `Demo result set to ${dto.result}`,
                metadata: { result: dto.result, byUserId: userId },
            },
        });
        const trigger = dto.result === client_1.DemoResult.GOOD
            ? client_1.AutomationTrigger.DEMO_DONE_GOOD
            : client_1.AutomationTrigger.DEMO_DONE_OK;
        await this.comms.triggerAutomation(trigger, lead.instituteId, {
            leadId: lead.id,
            phone: lead.phone,
            name: lead.firstName,
        });
        if (dto.result === client_1.DemoResult.OK) {
            await this.prisma.task.create({
                data: {
                    instituteId: lead.instituteId,
                    assignedToId: lead.assignedToId || userId,
                    createdById: userId,
                    leadId: lead.id,
                    title: `Call ${lead.firstName}'s parent — Demo was OK`,
                    description: 'Follow up on demo. Parent showed moderate interest.',
                    priority: 'NORMAL',
                },
            });
        }
        return updated;
    }
    async scheduleDemo(id, scheduledAt, userId) {
        const lead = await this.prisma.lead.findUnique({ where: { id } });
        if (!lead)
            throw new common_1.NotFoundException('Lead not found');
        const updated = await this.prisma.lead.update({
            where: { id },
            data: {
                demoScheduledAt: new Date(scheduledAt),
                stage: client_1.LeadStage.DEMO_SCHEDULED,
            },
        });
        await this.prisma.leadActivity.create({
            data: {
                leadId: id,
                type: client_1.ActivityType.STAGE_CHANGED,
                description: `Demo scheduled for ${scheduledAt}`,
                metadata: { scheduledAt, byUserId: userId },
            },
        });
        await this.comms.triggerAutomation(client_1.AutomationTrigger.DEMO_REMINDER, lead.instituteId, { leadId: lead.id, phone: lead.phone, name: lead.firstName, demoAt: scheduledAt });
        return updated;
    }
    async getDefaultInstituteId() {
        const institute = await this.prisma.institute.findFirst({
            where: { isActive: true },
        });
        if (!institute)
            throw new common_1.BadRequestException('No active institute configured');
        return institute.id;
    }
};
exports.LeadsService = LeadsService;
exports.LeadsService = LeadsService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        communications_service_1.CommunicationsService])
], LeadsService);
//# sourceMappingURL=leads.service.js.map