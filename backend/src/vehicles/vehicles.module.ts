import { Module } from '@nestjs/common';
import { VehiclesController } from './vehicles.controller';
import { VehiclesService } from './vehicles.service';
import { VehicleConfigController } from './vehicle-config.controller';

@Module({
  controllers: [VehiclesController, VehicleConfigController],
  providers: [VehiclesService],
  exports: [VehiclesService],
})
export class VehiclesModule {}
