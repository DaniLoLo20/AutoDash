import { Controller, Get, Post, Patch, Param, Query } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { TripsService } from './trips.service';

@ApiTags('trips')
@ApiBearerAuth()
@Controller('trips')
export class TripsController {
  constructor(private trips: TripsService) {}

  @Post(':vehicleId/start')
  @ApiOperation({ summary: 'Start a trip' })
  start(@Param('vehicleId') vehicleId: string) { return this.trips.startTrip(vehicleId); }

  @Patch(':id/end')
  @ApiOperation({ summary: 'End a trip' })
  end(@Param('id') id: string) { return this.trips.endTrip(id); }

  @Get(':vehicleId')
  @ApiOperation({ summary: 'Get trip history' })
  findAll(@Param('vehicleId') vehicleId: string, @Query('page') page = 1, @Query('limit') limit = 20) {
    return this.trips.findAll(vehicleId, +page, +limit);
  }

  @Get('detail/:id')
  @ApiOperation({ summary: 'Get trip detail' })
  findOne(@Param('id') id: string) { return this.trips.findOne(id); }
}
