import { Controller, Get, Post, Patch, Param, Body } from '@nestjs/common';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { MaintenanceService } from './maintenance.service';

@ApiTags('maintenance')
@ApiBearerAuth()
@Controller('maintenance')
export class MaintenanceController {
  constructor(private svc: MaintenanceService) {}
  @Get(':vehicleId')           findAll(@Param('vehicleId') id: string)             { return this.svc.findAll(id); }
  @Get(':vehicleId/upcoming')  upcoming(@Param('vehicleId') id: string)            { return this.svc.getUpcoming(id); }
  @Post(':vehicleId')          create(@Param('vehicleId') id: string, @Body() b: any) { return this.svc.create(id, b); }
  @Patch(':id/complete')       complete(@Param('id') id: string, @Body() b: any)   { return this.svc.complete(id, b); }
}
