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
exports.VehicleConfigController = void 0;
const openapi = require("@nestjs/swagger");
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const prisma_service_1 = require("../database/prisma.service");
const current_user_decorator_1 = require("../common/decorators/current-user.decorator");
let VehicleConfigController = class VehicleConfigController {
    constructor(prisma) {
        this.prisma = prisma;
    }
    async getConfig(id, user) {
        const vehicle = await this.prisma.vehicle.findFirst({
            where: { id, userId: user.id },
            include: { configuration: true },
        });
        if (!vehicle)
            return null;
        return vehicle.configuration;
    }
    async updateConfig(id, user, body) {
        const vehicle = await this.prisma.vehicle.findFirst({
            where: { id, userId: user.id },
        });
        if (!vehicle)
            throw new Error('Vehicle not found');
        return this.prisma.vehicleConfiguration.upsert({
            where: { vehicleId: id },
            update: body,
            create: { vehicleId: id, ...body },
        });
    }
    async updateConnection(id, user, body) {
        const vehicle = await this.prisma.vehicle.findFirst({
            where: { id, userId: user.id },
        });
        if (!vehicle)
            throw new Error('Vehicle not found');
        return this.prisma.vehicle.update({
            where: { id },
            data: {
                ...(body.connectionType && { connectionType: body.connectionType }),
                ...(body.deviceAddress !== undefined && { deviceAddress: body.deviceAddress }),
                ...(body.devicePort !== undefined && { devicePort: body.devicePort }),
                ...(body.alias && { alias: body.alias }),
            },
            include: { configuration: true },
        });
    }
};
exports.VehicleConfigController = VehicleConfigController;
__decorate([
    (0, common_1.Get)(':id/config'),
    (0, swagger_1.ApiOperation)({ summary: 'Get vehicle configuration' }),
    openapi.ApiResponse({ status: 200 }),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], VehicleConfigController.prototype, "getConfig", null);
__decorate([
    (0, common_1.Patch)(':id/config'),
    (0, swagger_1.ApiOperation)({ summary: 'Update vehicle configuration' }),
    openapi.ApiResponse({ status: 200 }),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, current_user_decorator_1.CurrentUser)()),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object, Object]),
    __metadata("design:returntype", Promise)
], VehicleConfigController.prototype, "updateConfig", null);
__decorate([
    (0, common_1.Patch)(':id/connection'),
    (0, swagger_1.ApiOperation)({ summary: 'Update vehicle connection settings' }),
    openapi.ApiResponse({ status: 200, type: Object }),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, current_user_decorator_1.CurrentUser)()),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object, Object]),
    __metadata("design:returntype", Promise)
], VehicleConfigController.prototype, "updateConnection", null);
exports.VehicleConfigController = VehicleConfigController = __decorate([
    (0, swagger_1.ApiTags)('vehicles'),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.Controller)('vehicles'),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], VehicleConfigController);
//# sourceMappingURL=vehicle-config.controller.js.map