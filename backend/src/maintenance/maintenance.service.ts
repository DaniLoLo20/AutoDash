import { Injectable } from '@nestjs/common';
import { PrismaService } from '../database/prisma.service';

@Injectable()
export class MaintenanceService {
  constructor(private prisma: PrismaService) {}

  findAll(vehicleId: string) {
    return this.prisma.maintenance.findMany({
      where: { vehicleId },
      orderBy: [{ status: 'asc' }, { dueDate: 'asc' }],
    });
  }

  create(vehicleId: string, data: any) {
    return this.prisma.maintenance.create({ data: { vehicleId, ...data } });
  }

  complete(id: string, data: any) {
    return this.prisma.maintenance.update({
      where: { id },
      data: { status: 'COMPLETED', completedAt: data.completedAt || new Date(), ...data },
    });
  }

  getUpcoming(vehicleId: string) {
    return this.prisma.maintenance.findMany({
      where: { vehicleId, status: { in: ['PENDING', 'SCHEDULED'] } },
      orderBy: { dueDate: 'asc' },
      take: 10,
    });
  }
}
