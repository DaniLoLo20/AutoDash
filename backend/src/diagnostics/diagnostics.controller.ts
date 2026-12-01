import { Controller, Get, Patch, Param } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { DiagnosticsService } from './diagnostics.service';

@ApiTags('diagnostics')
@ApiBearerAuth()
@Controller('diagnostics')
export class DiagnosticsController {
  constructor(private diagnostics: DiagnosticsService) {}

  @Get(':vehicleId')       findAll(@Param('vehicleId') id: string) { return this.diagnostics.findAll(id); }
  @Get(':vehicleId/active') getActive(@Param('vehicleId') id: string) { return this.diagnostics.getActive(id); }
  @Patch(':id/clear') @ApiOperation({ summary: 'Clear a DTC' }) clear(@Param('id') id: string) { return this.diagnostics.clearCode(id); }
}
