/**
 * AutoDash - Mock Telemetry Adapter
 *
 * Simulates realistic vehicle telemetry for development and testing.
 * No hardware required. Publishes plausible data with natural variation.
 */

import { TelemetryAdapter, TelemetrySnapshot, AdapterStatus } from './telemetry-adapter.interface';

export class MockAdapter implements TelemetryAdapter {
  private connected = false;
  private disconnectHandlers: Array<() => void> = [];
  private errorHandlers: Array<(e: Error) => void> = [];
  private startTime = Date.now();
  private baseRpm = 800;
  private errorCount = 0;

  async connect(): Promise<void> {
    console.log('[MockAdapter] Connecting to simulated ECU...');
    await this.delay(500);
    this.connected = true;
    this.startTime = Date.now();
    console.log('[MockAdapter] Connected to simulated ECU ✓');
  }

  async disconnect(): Promise<void> {
    this.connected = false;
    this.disconnectHandlers.forEach((h) => h());
  }

  isConnected(): boolean { return this.connected; }

  async readSnapshot(): Promise<TelemetrySnapshot> {
    if (!this.connected) throw new Error('Adapter not connected');

    // Simulate an engine warming up over the first 3 minutes
    const uptimeSec = (Date.now() - this.startTime) / 1000;
    const warmupFactor = Math.min(uptimeSec / 180, 1);

    // RPM oscillates around a base (idle → mild acceleration cycles)
    const rpmVariance = Math.sin(uptimeSec / 8) * 400 + Math.random() * 200;
    const rpm = Math.max(600, this.baseRpm + rpmVariance);

    // Speed follows RPM loosely
    const speed = Math.max(0, (rpm - 700) / 30 + (Math.random() - 0.5) * 5);

    // Temperature rises with warmup
    const engineTemp = 30 + warmupFactor * 70 + (Math.random() - 0.5) * 2;

    // Battery alternator output
    const batteryVoltage = 13.8 + (Math.random() - 0.5) * 0.6;

    // Fuel consumption rises with load
    const engineLoad = Math.min(100, 15 + (rpm / 1000) * 12 + (Math.random() - 0.5) * 5);
    const fuelInstant = 0.8 + (engineLoad / 100) * 15;

    return {
      speed:            Math.round(speed * 10) / 10,
      rpm:              Math.round(rpm),
      engineTemp:       Math.round(engineTemp * 10) / 10,
      intakeTemp:       20 + (Math.random() - 0.5) * 4,
      engineLoad:       Math.round(engineLoad * 10) / 10,
      throttlePosition: Math.round((engineLoad / 100) * 25 * 10) / 10,
      mafFlow:          Math.round((rpm / 1000) * 2.5 * 10) / 10,
      manifoldPressure: Math.round((85 + engineLoad * 0.15 + (Math.random() - 0.5) * 2) * 10) / 10,
      fuelInstant:      Math.round(fuelInstant * 10) / 10,
      fuelAverage:      9.2 + (Math.random() - 0.5) * 0.5,
      batteryVoltage:   Math.round(batteryVoltage * 100) / 100,
      checkEngine:      false,
      dtcCount:         0,
      runtime:          Math.floor(uptimeSec),
      latitude:         null,
      longitude:        null,
      altitude:         null,
    };
  }

  getStatus(): AdapterStatus {
    return {
      connected:    this.connected,
      adapterType:  'mock',
      deviceAddress: 'simulator',
      lastDataAt:   this.connected ? new Date() : null,
      errorCount:   this.errorCount,
    };
  }

  onDisconnect(handler: () => void) { this.disconnectHandlers.push(handler); }
  onError(handler: (e: Error) => void) { this.errorHandlers.push(handler); }

  private delay(ms: number) { return new Promise((r) => setTimeout(r, ms)); }
}
