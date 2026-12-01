import { Injectable } from '@nestjs/common';
import { PrismaService } from '../database/prisma.service';

@Injectable()
export class DiagnosticsService {
  constructor(private prisma: PrismaService) {}

  findAll(vehicleId: string) {
    return this.prisma.diagnosticCode.findMany({
      where: { vehicleId },
      orderBy: [{ status: 'asc' }, { firstSeenAt: 'desc' }],
    });
  }

  getActive(vehicleId: string) {
    return this.prisma.diagnosticCode.findMany({
      where: { vehicleId, status: 'ACTIVE' },
      orderBy: { firstSeenAt: 'desc' },
    });
  }

  clearCode(id: string) {
    return this.prisma.diagnosticCode.update({
      where: { id },
      data: { status: 'CLEARED', clearedAt: new Date() },
    });
  }
}
