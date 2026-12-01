import { Injectable } from '@nestjs/common';
import { PrismaService } from '../database/prisma.service';

export type TimeRange = '5m' | '30m' | '1h' | '6h' | '24h' | '7d' | '30d';

const RANGE_MS: Record<TimeRange, number> = {
  '5m':  5  * 60 * 1000,
  '30m': 30 * 60 * 1000,
  '1h':  60 * 60 * 1000,
  '6h':  6  * 60 * 60 * 1000,
  '24h': 24 * 60 * 60 * 1000,
  '7d':  7  * 24 * 60 * 60 * 1000,
  '30d': 30 * 24 * 60 * 60 * 1000,
};

@Injectable()
export class TelemetryService {
  constructor(private prisma: PrismaService) {}

  async getLatest(vehicleId: string) {
    return this.prisma.telemetrySample.findFirst({
      where: { vehicleId },
      orderBy: { timestamp: 'desc' },
    });
  }

  async getHistory(vehicleId: string, range: TimeRange = '30m') {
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

  async getStats(vehicleId: string, range: TimeRange = '24h') {
    const history = await this.getHistory(vehicleId, range);
    if (!history.length) return null;

    const nums = (arr: (number | null)[]) => arr.filter(Boolean) as number[];
    const avg  = (arr: number[]) => arr.length ? arr.reduce((a, b) => a + b, 0) / arr.length : null;
    const max  = (arr: number[]) => arr.length ? Math.max(...arr) : null;
    const min  = (arr: number[]) => arr.length ? Math.min(...arr) : null;

    const speeds = nums(history.map(h => h.speed));
    const rpms   = nums(history.map(h => h.rpm));
    const temps  = nums(history.map(h => h.engineTemp));
    const fuels  = nums(history.map(h => h.fuelInstant));

    return {
      sampleCount: history.length,
      speed:       { avg: avg(speeds), max: max(speeds), min: min(speeds) },
      rpm:         { avg: avg(rpms),   max: max(rpms),   min: min(rpms)   },
      engineTemp:  { avg: avg(temps),  max: max(temps),  min: min(temps)  },
      fuelInstant: { avg: avg(fuels),  max: max(fuels)                    },
    };
  }
}
