import { Controller, Get, Res } from '@nestjs/common';
import { Response } from 'express';
import { register, collectDefaultMetrics, Counter, Histogram } from 'prom-client';
import { Public } from '../common/decorators/public.decorator';

collectDefaultMetrics({ prefix: 'autodash_' });

export const telemetryCounter = new Counter({
  name: 'autodash_telemetry_messages_total',
  help: 'Telemetry messages processed',
  labelNames: ['vehicle_id'],
});

export const httpDuration = new Histogram({
  name: 'autodash_http_duration_seconds',
  help: 'HTTP request duration',
  labelNames: ['method', 'route'],
  buckets: [0.001, 0.005, 0.01, 0.05, 0.1, 0.5, 1, 5],
});

@Controller('metrics')
export class MetricsController {
  @Get()
  @Public()
  async metrics(@Res() res: Response) {
    res.set('Content-Type', register.contentType);
    res.end(await register.metrics());
  }
}
