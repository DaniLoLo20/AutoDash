import { Controller, Get } from '@nestjs/common';
import { Public } from '../common/decorators/public.decorator';
import { PrismaService } from '../database/prisma.service';

@Controller('health')
export class HealthController {
  constructor(private prisma: PrismaService) {}

  @Get()
  @Public()
  async health() {
    let dbStatus = 'ok';
    try { await this.prisma.$queryRaw`SELECT 1`; }
    catch { dbStatus = 'error'; }

    return {
      status: dbStatus === 'ok' ? 'ok' : 'degraded',
      timestamp: new Date().toISOString(),
      version: process.env.APP_VERSION || '0.1.0',
      services: { database: dbStatus, api: 'ok' },
    };
  }
}
