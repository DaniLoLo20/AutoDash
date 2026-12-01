"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var MqttService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.MqttService = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const mqtt_1 = require("mqtt");
const telemetry_gateway_1 = require("../websockets/telemetry.gateway");
const prisma_service_1 = require("../database/prisma.service");
let MqttService = MqttService_1 = class MqttService {
    constructor(cfg, gateway, prisma) {
        this.cfg = cfg;
        this.gateway = gateway;
        this.prisma = prisma;
        this.logger = new common_1.Logger(MqttService_1.name);
    }
    onModuleInit() { this.connect(); }
    onModuleDestroy() { this.client?.end(); }
    connect() {
        const host = this.cfg.get('MQTT_HOST', 'localhost');
        const port = this.cfg.get('MQTT_PORT', 1883);
        this.client = (0, mqtt_1.connect)(`mqtt://${host}:${port}`, {
            clientId: this.cfg.get('MQTT_CLIENT_ID', 'autodash-backend'),
            username: this.cfg.get('MQTT_USERNAME'),
            password: this.cfg.get('MQTT_PASSWORD'),
            reconnectPeriod: 5000,
            connectTimeout: 10000,
        });
        this.client.on('connect', () => { this.logger.log(`MQTT connected to ${host}:${port}`); this.subscribe(); });
        this.client.on('error', (e) => this.logger.error(`MQTT error: ${e.message}`));
        this.client.on('reconnect', () => this.logger.warn('MQTT reconnecting...'));
        this.client.on('message', (topic, payload) => this.handleMessage(topic, payload));
    }
    subscribe() {
        ['autodash/vehicles/+/telemetry', 'autodash/vehicles/+/diagnostics',
            'autodash/vehicles/+/status', 'autodash/vehicles/+/alerts']
            .forEach((t) => {
            this.client.subscribe(t, { qos: 1 }, (err) => {
                if (err)
                    this.logger.error(`Subscribe failed: ${t}`);
                else
                    this.logger.log(`Subscribed: ${t}`);
            });
        });
    }
    async handleMessage(topic, payload) {
        try {
            const data = JSON.parse(payload.toString());
            const parts = topic.split('/');
            const vehicleId = parts[2];
            const messageType = parts[3];
            switch (messageType) {
                case 'telemetry':
                    await this.onTelemetry(vehicleId, data);
                    break;
                case 'diagnostics':
                    await this.onDiagnostics(vehicleId, data);
                    break;
                case 'status':
                    await this.onStatus(vehicleId, data);
                    break;
                case 'alerts':
                    this.gateway.emitAlert(vehicleId, data);
                    break;
            }
        }
        catch (e) {
            this.logger.error(`Message handler error on ${topic}: ${e.message}`);
        }
    }
    async onTelemetry(vehicleId, msg) {
        const d = msg.data || {};
        await this.prisma.telemetrySample.create({
            data: {
                vehicleId,
                timestamp: msg.timestamp ? new Date(msg.timestamp) : new Date(),
                source: msg.source || 'obd2',
                speed: d.speed,
                rpm: d.rpm,
                engineTemp: d.engineTemp,
                intakeTemp: d.intakeTemp,
                engineLoad: d.engineLoad,
                throttlePos: d.throttlePosition,
                mafFlow: d.mafFlow,
                manifoldPress: d.manifoldPressure,
                fuelInstant: d.fuelInstant,
                fuelAverage: d.fuelAverage,
                batteryVoltage: d.batteryVoltage,
                checkEngine: msg.checkEngine || false,
                dtcCount: msg.dtcCount || 0,
                latitude: d.latitude,
                longitude: d.longitude,
                altitude: d.altitude,
                runtimeSeconds: d.runtime,
            },
        }).catch((e) => this.logger.error(`Persist error: ${e.message}`));
        await this.prisma.vehicle.update({
            where: { id: vehicleId },
            data: { isConnected: true, lastSeenAt: new Date() },
        }).catch(() => { });
        this.gateway.emitTelemetry(vehicleId, d);
        await this.checkThresholds(vehicleId, d);
    }
    async onDiagnostics(vehicleId, _data) {
        this.logger.debug(`Diagnostics update for vehicle ${vehicleId}`);
    }
    async onStatus(vehicleId, data) {
        await this.prisma.vehicle.update({
            where: { id: vehicleId },
            data: { isConnected: data.connected, lastSeenAt: new Date() },
        }).catch(() => { });
    }
    async checkThresholds(vehicleId, t) {
        const cfg = await this.prisma.vehicleConfiguration.findUnique({ where: { vehicleId } });
        if (!cfg?.enableAlerts)
            return;
        const checks = [
            {
                condition: t?.engineTemp != null && t.engineTemp > cfg.maxEngineTemp,
                title: 'High Engine Temperature',
                message: `Engine ${t?.engineTemp?.toFixed(1)}°C exceeds ${cfg.maxEngineTemp}°C`,
                severity: 'CRITICAL',
                triggerKey: 'engineTemp',
                triggerValue: t?.engineTemp,
                threshold: cfg.maxEngineTemp,
            },
            {
                condition: t?.rpm != null && t.rpm > cfg.maxRpm,
                title: 'High RPM',
                message: `RPM ${t?.rpm?.toFixed(0)} exceeds ${cfg.maxRpm}`,
                severity: 'WARNING',
                triggerKey: 'rpm',
                triggerValue: t?.rpm,
                threshold: cfg.maxRpm,
            },
            {
                condition: t?.batteryVoltage != null && t.batteryVoltage < cfg.minBatteryVoltage,
                title: 'Low Battery Voltage',
                message: `Battery ${t?.batteryVoltage?.toFixed(1)}V below ${cfg.minBatteryVoltage}V`,
                severity: 'WARNING',
                triggerKey: 'batteryVoltage',
                triggerValue: t?.batteryVoltage,
                threshold: cfg.minBatteryVoltage,
            },
        ];
        for (const c of checks.filter((x) => x.condition)) {
            await this.prisma.alert.create({
                data: { vehicleId, title: c.title, message: c.message, severity: c.severity, triggerKey: c.triggerKey, triggerValue: c.triggerValue, threshold: c.threshold, status: 'ACTIVE' },
            }).catch(() => { });
        }
    }
    publish(topic, message) {
        this.client?.publish(topic, message, { qos: 1 });
    }
};
exports.MqttService = MqttService;
exports.MqttService = MqttService = MqttService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [config_1.ConfigService,
        telemetry_gateway_1.TelemetryGateway,
        prisma_service_1.PrismaService])
], MqttService);
//# sourceMappingURL=mqtt.service.js.map