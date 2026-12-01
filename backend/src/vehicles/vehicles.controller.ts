import { Controller, Get, Post, Patch, Delete, Param, Body } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { VehiclesService } from './vehicles.service';
import { CurrentUser } from '../common/decorators/current-user.decorator';

@ApiTags('vehicles')
@ApiBearerAuth()
@Controller('vehicles')
export class VehiclesController {
  constructor(private vehicles: VehiclesService) {}

  @Get('models-3d')
  @ApiOperation({ summary: 'Get available 3D vehicle models' })
  getModels3D() { return this.vehicles.getModels3D(); }

  @Get()
  @ApiOperation({ summary: 'Get my vehicles' })
  findAll(@CurrentUser() user: any) { return this.vehicles.findAllForUser(user.id); }

  @Post()
  @ApiOperation({ summary: 'Add a vehicle' })
  create(@CurrentUser() user: any, @Body() body: any) { return this.vehicles.create(user.id, body); }

  @Get(':id')
  @ApiOperation({ summary: 'Get a vehicle' })
  findOne(@Param('id') id: string, @CurrentUser() user: any) { return this.vehicles.findOne(id, user.id); }

  @Patch(':id')
  @ApiOperation({ summary: 'Update a vehicle' })
  update(@Param('id') id: string, @CurrentUser() user: any, @Body() body: any) { return this.vehicles.update(id, user.id, body); }

  @Delete(':id')
  @ApiOperation({ summary: 'Remove a vehicle' })
  remove(@Param('id') id: string, @CurrentUser() user: any) { return this.vehicles.remove(id, user.id); }
}
