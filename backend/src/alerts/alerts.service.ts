import { Injectable } from '@nestjs/common';
import { PrismaService } from '../database/prisma.service';

@Injectable()
export class AlertsService {
  constructor(private prisma: PrismaService) {}

  findAll(vehicleId: string, status?: string) {
    return this.prisma.alert.findMany({
      where: { vehicleId, ...(status && { status: status as any }) },
      orderBy: { createdAt: 'desc' }, take: 100,
    });
  }

  acknowledge(id: string) {
    return this.prisma.alert.update({
      where: { id }, data: { status: 'ACKNOWLEDGED', acknowledgedAt: new Date() },
    });
  }

  resolve(id: string) {
    return this.prisma.alert.update({
      where: { id }, data: { status: 'RESOLVED', resolvedAt: new Date() },
    });
  }
}
