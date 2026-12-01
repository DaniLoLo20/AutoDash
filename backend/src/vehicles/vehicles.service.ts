import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../database/prisma.service';

@Injectable()
export class VehiclesService {
  constructor(private prisma: PrismaService) {}

  async create(userId: string, data: any) {
    return this.prisma.vehicle.create({
      data: { userId, ...data },
      include: { vehicleModel3D: true, configuration: true },
    });
  }

  async findAllForUser(userId: string) {
    return this.prisma.vehicle.findMany({
      where: { userId, isActive: true },
      include: { vehicleModel3D: true, configuration: true },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findOne(id: string, userId: string) {
    const v = await this.prisma.vehicle.findUnique({
      where: { id },
      include: { vehicleModel3D: true, configuration: true },
    });
    if (!v) throw new NotFoundException('Vehicle not found');
    if (v.userId !== userId) throw new ForbiddenException('Not your vehicle');
    return v;
  }

  async update(id: string, userId: string, data: any) {
    await this.findOne(id, userId);
    return this.prisma.vehicle.update({
      where: { id }, data,
      include: { vehicleModel3D: true, configuration: true },
    });
  }

  async remove(id: string, userId: string) {
    await this.findOne(id, userId);
    return this.prisma.vehicle.update({ where: { id }, data: { isActive: false } });
  }

  async getModels3D() {
    return this.prisma.vehicleModel3D.findMany({
      where: { isActive: true },
      orderBy: { name: 'asc' },
    });
  }
}
