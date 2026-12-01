import { Controller, Get, Param, Query } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation, ApiQuery } from '@nestjs/swagger';
import { TelemetryService, TimeRange } from './telemetry.service';

@ApiTags('telemetry')
@ApiBearerAuth()
@Controller('telemetry')
export class TelemetryController {
  constructor(private telemetry: TelemetryService) {}

  @Get(':vehicleId/latest')
  @ApiOperation({ summary: 'Get latest telemetry snapshot' })
  getLatest(@Param('vehicleId') vehicleId: string) {
    return this.telemetry.getLatest(vehicleId);
  }

  @Get(':vehicleId/history')
  @ApiOperation({ summary: 'Get telemetry history' })
  @ApiQuery({ name: 'range', enum: ['5m','30m','1h','6h','24h','7d','30d'], required: false })
  getHistory(@Param('vehicleId') vehicleId: string, @Query('range') range: TimeRange = '30m') {
    return this.telemetry.getHistory(vehicleId, range);
  }

  @Get(':vehicleId/stats')
  @ApiOperation({ summary: 'Get telemetry statistics' })
  @ApiQuery({ name: 'range', enum: ['5m','30m','1h','6h','24h','7d','30d'], required: false })
  getStats(@Param('vehicleId') vehicleId: string, @Query('range') range: TimeRange = '24h') {
    return this.telemetry.getStats(vehicleId, range);
  }
}
