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
exports.MaintenanceService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../database/prisma.service");
let MaintenanceService = class MaintenanceService {
    constructor(prisma) {
        this.prisma = prisma;
    }
    findAll(vehicleId) {
        return this.prisma.maintenance.findMany({
            where: { vehicleId },
            orderBy: [{ status: 'asc' }, { dueDate: 'asc' }],
        });
    }
    create(vehicleId, data) {
        return this.prisma.maintenance.create({ data: { vehicleId, ...data } });
    }
    complete(id, data) {
        return this.prisma.maintenance.update({
            where: { id },
            data: { status: 'COMPLETED', completedAt: data.completedAt || new Date(), ...data },
        });
    }
    getUpcoming(vehicleId) {
        return this.prisma.maintenance.findMany({
            where: { vehicleId, status: { in: ['PENDING', 'SCHEDULED'] } },
            orderBy: { dueDate: 'asc' },
            take: 10,
        });
    }
};
exports.MaintenanceService = MaintenanceService;
exports.MaintenanceService = MaintenanceService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], MaintenanceService);
//# sourceMappingURL=maintenance.service.js.map