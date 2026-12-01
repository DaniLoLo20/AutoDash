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
exports.VehiclesService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../database/prisma.service");
let VehiclesService = class VehiclesService {
    constructor(prisma) {
        this.prisma = prisma;
    }
    async create(userId, data) {
        return this.prisma.vehicle.create({
            data: { userId, ...data },
            include: { vehicleModel3D: true, configuration: true },
        });
    }
    async findAllForUser(userId) {
        return this.prisma.vehicle.findMany({
            where: { userId, isActive: true },
            include: { vehicleModel3D: true, configuration: true },
            orderBy: { createdAt: 'desc' },
        });
    }
    async findOne(id, userId) {
        const v = await this.prisma.vehicle.findUnique({
            where: { id },
            include: { vehicleModel3D: true, configuration: true },
        });
        if (!v)
            throw new common_1.NotFoundException('Vehicle not found');
        if (v.userId !== userId)
            throw new common_1.ForbiddenException('Not your vehicle');
        return v;
    }
    async update(id, userId, data) {
        await this.findOne(id, userId);
        return this.prisma.vehicle.update({
            where: { id }, data,
            include: { vehicleModel3D: true, configuration: true },
        });
    }
    async remove(id, userId) {
        await this.findOne(id, userId);
        return this.prisma.vehicle.update({ where: { id }, data: { isActive: false } });
    }
    async getModels3D() {
        return this.prisma.vehicleModel3D.findMany({
            where: { isActive: true },
            orderBy: { name: 'asc' },
        });
    }
};
exports.VehiclesService = VehiclesService;
exports.VehiclesService = VehiclesService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], VehiclesService);
//# sourceMappingURL=vehicles.service.js.map