import { Controller, Get, Patch, Param, Body } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { PrismaService } from '../database/prisma.service';
import { CurrentUser } from '../common/decorators/current-user.decorator';

@ApiTags('vehicles')
@ApiBearerAuth()
@Controller('vehicles')
export class VehicleConfigController {
  constructor(private prisma: PrismaService) {}

  @Get(':id/config')
  @ApiOperation({ summary: 'Get vehicle configuration' })
  async getConfig(@Param('id') id: string, @CurrentUser() user: any) {
    const vehicle = await this.prisma.vehicle.findFirst({
      where: { id, userId: user.id },
      include: { configuration: true },
    });
    if (!vehicle) return null;
    return vehicle.configuration;
  }

  @Patch(':id/config')
  @ApiOperation({ summary: 'Update vehicle configuration' })
  async updateConfig(
    @Param('id') id: string,
    @CurrentUser() user: any,
    @Body() body: any,
  ) {
    // Ownership check
    const vehicle = await this.prisma.vehicle.findFirst({
      where: { id, userId: user.id },
    });
    if (!vehicle) throw new Error('Vehicle not found');

    return this.prisma.vehicleConfiguration.upsert({
      where: { vehicleId: id },
      update: body,
      create: { vehicleId: id, ...body },
    });
  }

  @Patch(':id/connection')
  @ApiOperation({ summary: 'Update vehicle connection settings' })
  async updateConnection(
    @Param('id') id: string,
    @CurrentUser() user: any,
    @Body() body: { connectionType?: string; deviceAddress?: string; devicePort?: number; alias?: string },
  ) {
    const vehicle = await this.prisma.vehicle.findFirst({
      where: { id, userId: user.id },
    });
    if (!vehicle) throw new Error('Vehicle not found');

    return this.prisma.vehicle.update({
      where: { id },
      data: {
        ...(body.connectionType && { connectionType: body.connectionType as any }),
        ...(body.deviceAddress  !== undefined && { deviceAddress: body.deviceAddress }),
        ...(body.devicePort     !== undefined && { devicePort: body.devicePort }),
        ...(body.alias          && { alias: body.alias }),
      },
      include: { configuration: true },
    });
  }
}
