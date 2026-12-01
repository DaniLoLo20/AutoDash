import { connect, MqttClient } from 'mqtt';
import { TelemetrySnapshot } from '../adapters/telemetry-adapter.interface';

export class MqttPublisher {
  private client: MqttClient;
  private ready = false;

  constructor(
    private host: string,
    private port: number,
    private username: string,
    private password: string,
  ) {}

  connect(): Promise<void> {
    return new Promise((resolve, reject) => {
      this.client = connect(`mqtt://${this.host}:${this.port}`, {
        clientId: `obd-service-${Date.now()}`,
        username: this.username,
        password: this.password,
        reconnectPeriod: 5000,
        connectTimeout: 10000,
      });

      this.client.on('connect', () => {
        this.ready = true;
        console.log(`[MQTT] Connected to ${this.host}:${this.port}`);
        resolve();
      });

      this.client.on('error', (e) => {
        console.error(`[MQTT] Error: ${e.message}`);
        if (!this.ready) reject(e);
      });

      this.client.on('reconnect', () => console.warn('[MQTT] Reconnecting...'));
    });
  }

  publishTelemetry(vehicleId: string, snapshot: TelemetrySnapshot) {
    if (!this.ready) return;
    const payload = JSON.stringify({
      vehicleId,
      timestamp:   new Date().toISOString(),
      source:      'elm327-bluetooth',
      version:     '1.0',
      checkEngine: snapshot.checkEngine,
      dtcCount:    snapshot.dtcCount,
      data:        snapshot,
    });
    this.client.publish(`autodash/vehicles/${vehicleId}/telemetry`, payload, { qos: 1 });
  }

  publishStatus(vehicleId: string, connected: boolean) {
    if (!this.ready) return;
    this.client.publish(
      `autodash/vehicles/${vehicleId}/status`,
      JSON.stringify({ vehicleId, connected, timestamp: new Date().toISOString() }),
      { qos: 1, retain: true },
    );
  }

  disconnect() { this.client?.end(); }
}
