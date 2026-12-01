import { Injectable, OnModuleInit, OnModuleDestroy, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { connect, MqttClient } from 'mqtt';
import { TelemetryGateway } from '../websockets/telemetry.gateway';
import { PrismaService } from '../database/prisma.service';

@Injectable()
export class MqttService implements OnModuleInit, OnModuleDestroy {
  private client: MqttClient;
  private readonly logger = new Logger(MqttService.name);

  constructor(
    private cfg: ConfigService,
    private gateway: TelemetryGateway,
    private prisma: PrismaService,
  ) {}

  onModuleInit() { this.connect(); }
  onModuleDestroy() { this.client?.end(); }

  private connect() {
    const host = this.cfg.get('MQTT_HOST', 'localhost');
    const port = this.cfg.get<number>('MQTT_PORT', 1883);

    this.client = connect(`mqtt://${host}:${port}`, {
      clientId: this.cfg.get('MQTT_CLIENT_ID', 'autodash-backend'),
      username: this.cfg.get('MQTT_USERNAME'),
      password: this.cfg.get('MQTT_PASSWORD'),
      reconnectPeriod: 5000,
      connectTimeout: 10000,
    });

    this.client.on('connect',   () => { this.logger.log(`MQTT connected to ${host}:${port}`); this.subscribe(); });
    this.client.on('error',     (e) => this.logger.error(`MQTT error: ${e.message}`));
    this.client.on('reconnect', () => this.logger.warn('MQTT reconnecting...'));
    this.client.on('message',   (topic, payload) => this.handleMessage(topic, payload));
  }

  private subscribe() {
    ['autodash/vehicles/+/telemetry', 'autodash/vehicles/+/diagnostics',
     'autodash/vehicles/+/status',    'autodash/vehicles/+/alerts']
      .forEach((t) => {
        this.client.subscribe(t, { qos: 1 }, (err) => {
          if (err) this.logger.error(`Subscribe failed: ${t}`);
          else     this.logger.log(`Subscribed: ${t}`);
        });
      });
  }

  private async handleMessage(topic: string, payload: Buffer) {
    try {
      const data  = JSON.parse(payload.toString());
      const parts = topic.split('/');
      const vehicleId   = parts[2];
      const messageType = parts[3];

      switch (messageType) {
        case 'telemetry':   await this.onTelemetry(vehicleId, data);  break;
        case 'diagnostics': await this.onDiagnostics(vehicleId, data); break;
        case 'status':      await this.onStatus(vehicleId, data);      break;
        case 'alerts':      this.gateway.emitAlert(vehicleId, data);   break;
      }
    } catch (e) {
      this.logger.error(`Message handler error on ${topic}: ${e.message}`);
    }
  }

  private async onTelemetry(vehicleId: string, msg: any) {
    const d = msg.data || {};

    // Persist sample
    await this.prisma.telemetrySample.create({
      data: {
        vehicleId,
        timestamp:      msg.timestamp ? new Date(msg.timestamp) : new Date(),
        source:         msg.source || 'obd2',
        speed:          d.speed,
        rpm:            d.rpm,
        engineTemp:     d.engineTemp,
        intakeTemp:     d.intakeTemp,
        engineLoad:     d.engineLoad,
        throttlePos:    d.throttlePosition,
        mafFlow:        d.mafFlow,
        manifoldPress:  d.manifoldPressure,
        fuelInstant:    d.fuelInstant,
        fuelAverage:    d.fuelAverage,
        batteryVoltage: d.batteryVoltage,
        checkEngine:    msg.checkEngine || false,
        dtcCount:       msg.dtcCount    || 0,
        latitude:       d.latitude,
        longitude:      d.longitude,
        altitude:       d.altitude,
        runtimeSeconds: d.runtime,
      },
    }).catch((e) => this.logger.error(`Persist error: ${e.message}`));

    // Update vehicle last-seen
    await this.prisma.vehicle.update({
      where: { id: vehicleId },
      data: { isConnected: true, lastSeenAt: new Date() },
    }).catch(() => {});

    // Broadcast to WebSocket subscribers
    this.gateway.emitTelemetry(vehicleId, d);

    // Check alert thresholds
    await this.checkThresholds(vehicleId, d);
  }

  private async onDiagnostics(vehicleId: string, _data: any) {
    this.logger.debug(`Diagnostics update for vehicle ${vehicleId}`);
  }

  private async onStatus(vehicleId: string, data: any) {
    await this.prisma.vehicle.update({
      where: { id: vehicleId },
      data: { isConnected: data.connected, lastSeenAt: new Date() },
    }).catch(() => {});
  }

  private async checkThresholds(vehicleId: string, t: any) {
    const cfg = await this.prisma.vehicleConfiguration.findUnique({ where: { vehicleId } });
    if (!cfg?.enableAlerts) return;

    const checks: Array<{ condition: boolean; title: string; message: string; severity: any; triggerKey: string; triggerValue: number; threshold: number }> = [
      {
        condition:    t?.engineTemp    != null && t.engineTemp    > cfg.maxEngineTemp,
        title:        'High Engine Temperature',
        message:      `Engine ${t?.engineTemp?.toFixed(1)}°C exceeds ${cfg.maxEngineTemp}°C`,
        severity:     'CRITICAL',
        triggerKey:   'engineTemp',
        triggerValue: t?.engineTemp,
        threshold:    cfg.maxEngineTemp,
      },
      {
        condition:    t?.rpm           != null && t.rpm           > cfg.maxRpm,
        title:        'High RPM',
        message:      `RPM ${t?.rpm?.toFixed(0)} exceeds ${cfg.maxRpm}`,
        severity:     'WARNING',
        triggerKey:   'rpm',
        triggerValue: t?.rpm,
        threshold:    cfg.maxRpm,
      },
      {
        condition:    t?.batteryVoltage != null && t.batteryVoltage < cfg.minBatteryVoltage,
        title:        'Low Battery Voltage',
        message:      `Battery ${t?.batteryVoltage?.toFixed(1)}V below ${cfg.minBatteryVoltage}V`,
        severity:     'WARNING',
        triggerKey:   'batteryVoltage',
        triggerValue: t?.batteryVoltage,
        threshold:    cfg.minBatteryVoltage,
      },
    ];

    for (const c of checks.filter((x) => x.condition)) {
      await this.prisma.alert.create({
        data: { vehicleId, title: c.title, message: c.message, severity: c.severity, triggerKey: c.triggerKey, triggerValue: c.triggerValue, threshold: c.threshold, status: 'ACTIVE' },
      }).catch(() => {});
    }
  }

  publish(topic: string, message: string) {
    this.client?.publish(topic, message, { qos: 1 });
  }
}
