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
exports.TripsService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../database/prisma.service");
let TripsService = class TripsService {
    constructor(prisma) {
        this.prisma = prisma;
    }
    async startTrip(vehicleId) {
        await this.prisma.trip.updateMany({ where: { vehicleId, status: 'ACTIVE' }, data: { status: 'CANCELLED' } });
        return this.prisma.trip.create({ data: { vehicleId, status: 'ACTIVE' } });
    }
    async endTrip(tripId) {
        const trip = await this.prisma.trip.findUnique({ where: { id: tripId } });
        if (!trip)
            throw new common_1.NotFoundException('Trip not found');
        const endAt = new Date();
        const durationSeconds = Math.floor((endAt.getTime() - trip.startAt.getTime()) / 1000);
        const samples = await this.prisma.telemetrySample.findMany({
            where: { vehicleId: trip.vehicleId, timestamp: { gte: trip.startAt, lte: endAt } },
            select: { speed: true, rpm: true, fuelInstant: true },
        });
        const nums = (arr) => arr.filter(Boolean);
        const avg = (arr) => arr.length ? arr.reduce((a, b) => a + b, 0) / arr.length : null;
        const speeds = nums(samples.map(s => s.speed));
        const rpms = nums(samples.map(s => s.rpm));
        const fuels = nums(samples.map(s => s.fuelInstant));
        return this.prisma.trip.update({
            where: { id: tripId },
            data: {
                status: 'COMPLETED', endAt, durationSeconds,
                avgSpeedKmh: avg(speeds), maxSpeedKmh: speeds.length ? Math.max(...speeds) : null,
                avgRpm: avg(rpms), maxRpm: rpms.length ? Math.max(...rpms) : null,
                avgFuelL100km: avg(fuels),
            },
        });
    }
    async findAll(vehicleId, page = 1, limit = 20) {
        const skip = (page - 1) * limit;
        const [trips, total] = await Promise.all([
            this.prisma.trip.findMany({ where: { vehicleId }, orderBy: { startAt: 'desc' }, skip, take: limit }),
            this.prisma.trip.count({ where: { vehicleId } }),
        ]);
        return { trips, total, page, limit };
    }
    async findOne(id) {
        const trip = await this.prisma.trip.findUnique({ where: { id } });
        if (!trip)
            throw new common_1.NotFoundException('Trip not found');
        return trip;
    }
};
exports.TripsService = TripsService;
exports.TripsService = TripsService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], TripsService);
//# sourceMappingURL=trips.service.js.map