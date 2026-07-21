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
exports.CommunicationsService = void 0;
const common_1 = require("@nestjs/common");
const client_1 = require("@prisma/client");
const prisma_service_1 = require("../prisma/prisma.service");
let CommunicationsService = class CommunicationsService {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    async triggerAutomation(trigger, instituteId, context) {
        const rules = await this.prisma.automationRule.findMany({
            where: { trigger, instituteId, isActive: true },
            include: { template: true },
        });
        for (const rule of rules) {
            if (!rule.template)
                continue;
            const messageBody = this.interpolate(rule.template.body, context);
            const log = await this.prisma.automationLog.create({
                data: {
                    ruleId: rule.id,
                    leadId: context.leadId,
                    studentId: context.studentId,
                    trigger,
                    status: client_1.MessageStatus.QUEUED,
                },
            });
            const success = await this.mockSendWhatsApp(context.phone, messageBody);
            await this.prisma.communicationLog.create({
                data: {
                    leadId: context.leadId,
                    studentId: context.studentId,
                    templateId: rule.template.id,
                    channel: client_1.MessageChannel.WHATSAPP,
                    recipient: context.phone,
                    messageBody,
                    status: success ? client_1.MessageStatus.SENT : client_1.MessageStatus.FAILED,
                    sentAt: new Date(),
                },
            });
            await this.prisma.automationLog.update({
                where: { id: log.id },
                data: { status: success ? client_1.MessageStatus.SENT : client_1.MessageStatus.FAILED },
            });
        }
    }
    async sendManualMessage(dto) {
        const success = await this.mockSendWhatsApp(dto.phone, dto.message);
        return this.prisma.communicationLog.create({
            data: {
                leadId: dto.leadId,
                studentId: dto.studentId,
                channel: client_1.MessageChannel.WHATSAPP,
                recipient: dto.phone,
                messageBody: dto.message,
                status: success ? client_1.MessageStatus.SENT : client_1.MessageStatus.FAILED,
                sentAt: new Date(),
            },
        });
    }
    async getLogsForLead(leadId) {
        return this.prisma.communicationLog.findMany({
            where: { leadId },
            orderBy: { sentAt: 'desc' },
        });
    }
    async getLogsForStudent(studentId) {
        return this.prisma.communicationLog.findMany({
            where: { studentId },
            orderBy: { sentAt: 'desc' },
        });
    }
    interpolate(template, context) {
        return template.replace(/\{\{(\w+)\}\}/g, (_, key) => context[key] ?? `{{${key}}}`);
    }
    async mockSendWhatsApp(phone, message) {
        console.log(`[MOCK WhatsApp] To: ${phone}`);
        console.log(`[MOCK WhatsApp] Message: ${message}`);
        return true;
    }
};
exports.CommunicationsService = CommunicationsService;
exports.CommunicationsService = CommunicationsService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], CommunicationsService);
//# sourceMappingURL=communications.service.js.map