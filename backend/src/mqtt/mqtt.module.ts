import { Module } from '@nestjs/common';
import { MqttService } from './mqtt.service';
import { WebsocketsModule } from '../websockets/websockets.module';

@Module({
  imports: [WebsocketsModule],
  providers: [MqttService],
  exports: [MqttService],
})
export class MqttModule {}
