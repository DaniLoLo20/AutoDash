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
exports.TelemetryService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../database/prisma.service");
const RANGE_MS = {
    '5m': 5 * 60 * 1000,
    '30m': 30 * 60 * 1000,
    '1h': 60 * 60 * 1000,
    '6h': 6 * 60 * 60 * 1000,
    '24h': 24 * 60 * 60 * 1000,
    '7d': 7 * 24 * 60 * 60 * 1000,
    '30d': 30 * 24 * 60 * 60 * 1000,
};
let TelemetryService = class TelemetryService {
    constructor(prisma) {
        this.prisma = prisma;
    }
    async getLatest(vehicleId) {
        return this.prisma.telemetrySample.findFirst({
            where: { vehicleId },
            orderBy: { timestamp: 'desc' },
        });
    }
    async getHistory(vehicleId, range = '30m') {
        const since = new Date(Date.now() - RANGE_MS[range]);
        return this.prisma.telemetrySample.findMany({
            where: { vehicleId, timestamp: { gte: since } },
            orderBy: { timestamp: 'asc' },
            select: {
                timestamp: true, speed: true, rpm: true,
                engineTemp: true, batteryVoltage: true,
                fuelInstant: true, engineLoad: true, throttlePos: true,
            },
        });
    }
    async getStats(vehicleId, range = '24h') {
        const history = await this.getHistory(vehicleId, range);
        if (!history.length)
            return null;
        const nums = (arr) => arr.filter(Boolean);
        const avg = (arr) => arr.length ? arr.reduce((a, b) => a + b, 0) / arr.length : null;
        const max = (arr) => arr.length ? Math.max(...arr) : null;
        const min = (arr) => arr.length ? Math.min(...arr) : null;
        const speeds = nums(history.map(h => h.speed));
        const rpms = nums(history.map(h => h.rpm));
        const temps = nums(history.map(h => h.engineTemp));
        const fuels = nums(history.map(h => h.fuelInstant));
        return {
            sampleCount: history.length,
            speed: { avg: avg(speeds), max: max(speeds), min: min(speeds) },
            rpm: { avg: avg(rpms), max: max(rpms), min: min(rpms) },
            engineTemp: { avg: avg(temps), max: max(temps), min: min(temps) },
            fuelInstant: { avg: avg(fuels), max: max(fuels) },
        };
    }
};
exports.TelemetryService = TelemetryService;
exports.TelemetryService = TelemetryService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], TelemetryService);
//# sourceMappingURL=telemetry.service.js.map