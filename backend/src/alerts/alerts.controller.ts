import { Controller, Get, Patch, Param, Query } from '@nestjs/common';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { AlertsService } from './alerts.service';

@ApiTags('alerts')
@ApiBearerAuth()
@Controller('alerts')
export class AlertsController {
  constructor(private alerts: AlertsService) {}
  @Get(':vehicleId')              findAll(@Param('vehicleId') id: string, @Query('status') s?: string) { return this.alerts.findAll(id, s); }
  @Patch(':id/acknowledge')       ack(@Param('id') id: string)    { return this.alerts.acknowledge(id); }
  @Patch(':id/resolve')           resolve(@Param('id') id: string) { return this.alerts.resolve(id); }
}
