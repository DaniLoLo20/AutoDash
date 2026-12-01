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
exports.TelemetryController = void 0;
const openapi = require("@nestjs/swagger");
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const telemetry_service_1 = require("./telemetry.service");
let TelemetryController = class TelemetryController {
    constructor(telemetry) {
        this.telemetry = telemetry;
    }
    getLatest(vehicleId) {
        return this.telemetry.getLatest(vehicleId);
    }
    getHistory(vehicleId, range = '30m') {
        return this.telemetry.getHistory(vehicleId, range);
    }
    getStats(vehicleId, range = '24h') {
        return this.telemetry.getStats(vehicleId, range);
    }
};
exports.TelemetryController = TelemetryController;
__decorate([
    (0, common_1.Get)(':vehicleId/latest'),
    (0, swagger_1.ApiOperation)({ summary: 'Get latest telemetry snapshot' }),
    openapi.ApiResponse({ status: 200 }),
    __param(0, (0, common_1.Param)('vehicleId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], TelemetryController.prototype, "getLatest", null);
__decorate([
    (0, common_1.Get)(':vehicleId/history'),
    (0, swagger_1.ApiOperation)({ summary: 'Get telemetry history' }),
    (0, swagger_1.ApiQuery)({ name: 'range', enum: ['5m', '30m', '1h', '6h', '24h', '7d', '30d'], required: false }),
    openapi.ApiResponse({ status: 200 }),
    __param(0, (0, common_1.Param)('vehicleId')),
    __param(1, (0, common_1.Query)('range')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", void 0)
], TelemetryController.prototype, "getHistory", null);
__decorate([
    (0, common_1.Get)(':vehicleId/stats'),
    (0, swagger_1.ApiOperation)({ summary: 'Get telemetry statistics' }),
    (0, swagger_1.ApiQuery)({ name: 'range', enum: ['5m', '30m', '1h', '6h', '24h', '7d', '30d'], required: false }),
    openapi.ApiResponse({ status: 200 }),
    __param(0, (0, common_1.Param)('vehicleId')),
    __param(1, (0, common_1.Query)('range')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", void 0)
], TelemetryController.prototype, "getStats", null);
exports.TelemetryController = TelemetryController = __decorate([
    (0, swagger_1.ApiTags)('telemetry'),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.Controller)('telemetry'),
    __metadata("design:paramtypes", [telemetry_service_1.TelemetryService])
], TelemetryController);
//# sourceMappingURL=telemetry.controller.js.map