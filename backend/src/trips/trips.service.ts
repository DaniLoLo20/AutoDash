import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../database/prisma.service';

@Injectable()
export class TripsService {
  constructor(private prisma: PrismaService) {}

  async startTrip(vehicleId: string) {
    await this.prisma.trip.updateMany({ where: { vehicleId, status: 'ACTIVE' }, data: { status: 'CANCELLED' } });
    return this.prisma.trip.create({ data: { vehicleId, status: 'ACTIVE' } });
  }

  async endTrip(tripId: string) {
    const trip = await this.prisma.trip.findUnique({ where: { id: tripId } });
    if (!trip) throw new NotFoundException('Trip not found');
    const endAt = new Date();
    const durationSeconds = Math.floor((endAt.getTime() - trip.startAt.getTime()) / 1000);
    const samples = await this.prisma.telemetrySample.findMany({
      where: { vehicleId: trip.vehicleId, timestamp: { gte: trip.startAt, lte: endAt } },
      select: { speed: true, rpm: true, fuelInstant: true },
    });
    const nums = (arr: (number | null)[]) => arr.filter(Boolean) as number[];
    const avg  = (arr: number[]) => arr.length ? arr.reduce((a, b) => a + b, 0) / arr.length : null;
    const speeds = nums(samples.map(s => s.speed));
    const rpms   = nums(samples.map(s => s.rpm));
    const fuels  = nums(samples.map(s => s.fuelInstant));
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

  async findAll(vehicleId: string, page = 1, limit = 20) {
    const skip = (page - 1) * limit;
    const [trips, total] = await Promise.all([
      this.prisma.trip.findMany({ where: { vehicleId }, orderBy: { startAt: 'desc' }, skip, take: limit }),
      this.prisma.trip.count({ where: { vehicleId } }),
    ]);
    return { trips, total, page, limit };
  }

  async findOne(id: string) {
    const trip = await this.prisma.trip.findUnique({ where: { id } });
    if (!trip) throw new NotFoundException('Trip not found');
    return trip;
  }
}
