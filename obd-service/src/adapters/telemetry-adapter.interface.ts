/**
 * AutoDash - Telemetry Adapter Interface
 *
 * All hardware/protocol adapters MUST implement this interface.
 * This decouples the OBD service from any specific device or protocol,
 * enabling future adapters (ESP32, Teltonika, BLE, CAN BUS) to drop
 * in without changing any other code.
 */

export interface TelemetrySnapshot {
  speed:            number | null;  // km/h
  rpm:              number | null;  // rev/min
  engineTemp:       number | null;  // °C
  intakeTemp:       number | null;  // °C
  engineLoad:       number | null;  // %
  throttlePosition: number | null;  // %
  mafFlow:          number | null;  // g/s
  manifoldPressure: number | null;  // kPa
  fuelInstant:      number | null;  // L/100km
  fuelAverage:      number | null;  // L/100km
  batteryVoltage:   number | null;  // V
  checkEngine:      boolean;
  dtcCount:         number;
  runtime:          number | null;  // seconds
  latitude:         number | null;
  longitude:        number | null;
  altitude:         number | null;
}

export interface AdapterStatus {
  connected:    boolean;
  adapterType:  string;
  deviceAddress: string | null;
  lastDataAt:   Date | null;
  errorCount:   number;
}

export interface TelemetryAdapter {
  connect(): Promise<void>;
  disconnect(): Promise<void>;
  isConnected(): boolean;
  readSnapshot(): Promise<TelemetrySnapshot>;
  getStatus(): AdapterStatus;
  onDisconnect(handler: () => void): void;
  onError(handler: (err: Error) => void): void;
}
