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
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.LeadsController = void 0;
const common_1 = require("@nestjs/common");
const client_1 = require("@prisma/client");
const leads_service_1 = require("./leads.service");
const public_decorator_1 = require("../common/decorators/public.decorator");
const roles_decorator_1 = require("../common/decorators/roles.decorator");
const current_user_decorator_1 = require("../common/decorators/current-user.decorator");
let LeadsController = class LeadsController {
    leadsService;
    constructor(leadsService) {
        this.leadsService = leadsService;
    }
    createFromDemoForm(body) {
        return this.leadsService.createFromDemoForm(body);
    }
    create(dto, user) {
        return this.leadsService.create({ ...dto, instituteId: dto.instituteId || user.instituteId });
    }
    findAll(user, stage) {
        return this.leadsService.findAll(user.instituteId, stage);
    }
    findOne(id) {
        return this.leadsService.findOne(id);
    }
    updateStage(id, dto, user) {
        return this.leadsService.updateStage(id, dto, user.id);
    }
    scheduleDemo(id, body, user) {
        return this.leadsService.scheduleDemo(id, body.scheduledAt, user.id);
    }
    setDemoResult(id, dto, user) {
        return this.leadsService.setDemoResult(id, dto, user.id);
    }
};
exports.LeadsController = LeadsController;
__decorate([
    (0, public_decorator_1.Public)(),
    (0, common_1.Post)('demo-feedback'),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], LeadsController.prototype, "createFromDemoForm", null);
__decorate([
    (0, common_1.Post)(),
    (0, roles_decorator_1.Roles)(client_1.Role.MASTER_ADMIN, client_1.Role.INSTITUTE_ADMIN, client_1.Role.TEACHER),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [leads_service_1.CreateLeadDto, Object]),
    __metadata("design:returntype", void 0)
], LeadsController.prototype, "create", null);
__decorate([
    (0, common_1.Get)(),
    (0, roles_decorator_1.Roles)(client_1.Role.MASTER_ADMIN, client_1.Role.INSTITUTE_ADMIN, client_1.Role.TEACHER),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Query)('stage')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", void 0)
], LeadsController.prototype, "findAll", null);
__decorate([
    (0, common_1.Get)(':id'),
    (0, roles_decorator_1.Roles)(client_1.Role.MASTER_ADMIN, client_1.Role.INSTITUTE_ADMIN, client_1.Role.TEACHER),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], LeadsController.prototype, "findOne", null);
__decorate([
    (0, common_1.Patch)(':id/stage'),
    (0, roles_decorator_1.Roles)(client_1.Role.MASTER_ADMIN, client_1.Role.INSTITUTE_ADMIN, client_1.Role.TEACHER),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __param(2, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, leads_service_1.UpdateLeadStageDto, Object]),
    __metadata("design:returntype", void 0)
], LeadsController.prototype, "updateStage", null);
__decorate([
    (0, common_1.Patch)(':id/schedule-demo'),
    (0, roles_decorator_1.Roles)(client_1.Role.MASTER_ADMIN, client_1.Role.INSTITUTE_ADMIN, client_1.Role.TEACHER),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __param(2, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object, Object]),
    __metadata("design:returntype", void 0)
], LeadsController.prototype, "scheduleDemo", null);
__decorate([
    (0, common_1.Patch)(':id/demo-result'),
    (0, roles_decorator_1.Roles)(client_1.Role.MASTER_ADMIN, client_1.Role.INSTITUTE_ADMIN, client_1.Role.TEACHER),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __param(2, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, leads_service_1.SetDemoResultDto, Object]),
    __metadata("design:returntype", void 0)
], LeadsController.prototype, "setDemoResult", null);
exports.LeadsController = LeadsController = __decorate([
    (0, common_1.Controller)('leads'),
    __metadata("design:paramtypes", [leads_service_1.LeadsService])
], LeadsController);
//# sourceMappingURL=leads.controller.js.map