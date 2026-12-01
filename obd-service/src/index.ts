/**
 * AutoDash OBD Service - Main Entry Point
 *
 * This microservice bridges vehicle hardware to the MQTT broker.
 * It uses the Adapter pattern so the underlying data source (ELM327,
 * ESP32, mock, etc.) can be swapped without changing anything else.
 */

import express from 'express';
import NodeCache from 'node-cache';
import { TelemetryAdapter } from './adapters/telemetry-adapter.interface';
import { MockAdapter } from './adapters/mock.adapter';
import { MqttPublisher } from './mqtt/mqtt-publisher';

const PORT            = parseInt(process.env.OBD_SERVICE_PORT  || '3002', 10);
const VEHICLE_ID      = process.env.OBD_VEHICLE_ID             || 'demo-vehicle';
const POLLING_MS      = parseInt(process.env.OBD_POLLING_INTERVAL_MS || '500', 10);
const RECONNECT_MS    = parseInt(process.env.OBD_RECONNECT_INTERVAL_MS || '5000', 10);
const CACHE_TTL_MS    = parseInt(process.env.OBD_CACHE_TTL_MS  || '2000', 10);
const ADAPTER_TYPE    = process.env.OBD_ADAPTER_TYPE           || 'mock';

const MQTT_HOST       = process.env.MQTT_HOST     || 'localhost';
const MQTT_PORT       = parseInt(process.env.MQTT_PORT || '1883', 10);
const MQTT_USER       = process.env.MQTT_USERNAME  || '';
const MQTT_PASS       = process.env.MQTT_PASSWORD  || '';

// In-memory cache for the last known snapshot (survives brief disconnections)
const cache = new NodeCache({ stdTTL: CACHE_TTL_MS / 1000, useClones: false });

// ----------------------------------------------------------------
// Adapter factory - add new adapters here
// ----------------------------------------------------------------
function createAdapter(): TelemetryAdapter {
  switch (ADAPTER_TYPE) {
    case 'elm327-bluetooth': {
      // const { ELM327BluetoothAdapter } = require('./adapters/elm327-bluetooth.adapter');
      // return new ELM327BluetoothAdapter({ address: process.env.OBD_ELM327_ADDRESS });
      console.warn('[OBD] ELM327 Bluetooth adapter not yet implemented — falling back to mock');
      return new MockAdapter();
    }
    case 'mock':
    default:
      return new MockAdapter();
  }
}

// ----------------------------------------------------------------
// Application state
// ----------------------------------------------------------------
let adapter: TelemetryAdapter;
let publisher: MqttPublisher;
let pollingTimer: NodeJS.Timeout | null = null;
let isShuttingDown = false;

async function startPolling() {
  if (pollingTimer) clearInterval(pollingTimer);

  pollingTimer = setInterval(async () => {
    if (!adapter.isConnected()) return;
    try {
      const snapshot = await adapter.readSnapshot();
      cache.set('latest', snapshot);
      publisher.publishTelemetry(VEHICLE_ID, snapshot);
    } catch (e) {
      console.error('[OBD] Polling error:', (e as Error).message);
    }
  }, POLLING_MS);

  console.log(`[OBD] Polling started (${POLLING_MS}ms interval)`);
}

async function connectAdapter() {
  try {
    await adapter.connect();
    publisher.publishStatus(VEHICLE_ID, true);
    await startPolling();
  } catch (e) {
    console.error('[OBD] Connection failed:', (e as Error).message);
    scheduleReconnect();
  }
}

function scheduleReconnect() {
  if (isShuttingDown) return;
  console.log(`[OBD] Reconnecting in ${RECONNECT_MS}ms...`);
  setTimeout(async () => {
    if (!isShuttingDown) await connectAdapter();
  }, RECONNECT_MS);
}

async function main() {
  console.log('\n🔌 AutoDash OBD Service starting...');
  console.log(`   Adapter:  ${ADAPTER_TYPE}`);
  console.log(`   Vehicle:  ${VEHICLE_ID}`);
  console.log(`   Polling:  ${POLLING_MS}ms`);
  console.log(`   MQTT:     ${MQTT_HOST}:${MQTT_PORT}\n`);

  // Create adapter
  adapter = createAdapter();

  adapter.onDisconnect(() => {
    console.warn('[OBD] Adapter disconnected');
    publisher.publishStatus(VEHICLE_ID, false);
    if (pollingTimer) { clearInterval(pollingTimer); pollingTimer = null; }
    scheduleReconnect();
  });

  adapter.onError((e) => {
    console.error('[OBD] Adapter error:', e.message);
  });

  // Connect MQTT publisher
  publisher = new MqttPublisher(MQTT_HOST, MQTT_PORT, MQTT_USER, MQTT_PASS);
  try {
    await publisher.connect();
  } catch (e) {
    console.error('[OBD] MQTT connection failed:', (e as Error).message);
    // Continue anyway — will retry
  }

  // Connect hardware adapter
  await connectAdapter();

  // ----------------------------------------------------------------
  // HTTP Health / Status server
  // ----------------------------------------------------------------
  const app = express();
  app.use(express.json());

  app.get('/health', (_req, res) => {
    res.json({
      status: adapter.isConnected() ? 'ok' : 'disconnected',
      timestamp: new Date().toISOString(),
      adapter: adapter.getStatus(),
      vehicleId: VEHICLE_ID,
    });
  });

  app.get('/snapshot', (_req, res) => {
    const latest = cache.get('latest');
    if (!latest) return res.status(503).json({ error: 'No data available' });
    res.json({ vehicleId: VEHICLE_ID, timestamp: new Date().toISOString(), data: latest });
  });

  app.post('/command', (req, res) => {
    const { command } = req.body;
    // Future: forward commands to adapter (e.g. clear DTCs)
    console.log(`[OBD] Command received: ${command}`);
    res.json({ received: true, command });
  });

  app.get('/metrics', (_req, res) => {
    res.set('Content-Type', 'text/plain');
    const status = adapter.getStatus();
    res.end([
      `# HELP obd_connected OBD adapter connection status`,
      `# TYPE obd_connected gauge`,
      `obd_connected{vehicle="${VEHICLE_ID}"} ${status.connected ? 1 : 0}`,
      `# HELP obd_error_count Total adapter errors`,
      `# TYPE obd_error_count counter`,
      `obd_error_count{vehicle="${VEHICLE_ID}"} ${status.errorCount}`,
    ].join('\n'));
  });

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`🏥 OBD Service health → http://0.0.0.0:${PORT}/health`);
  });

  // Graceful shutdown
  process.on('SIGTERM', async () => {
    isShuttingDown = true;
    console.log('[OBD] Shutting down...');
    if (pollingTimer) clearInterval(pollingTimer);
    await adapter.disconnect();
    publisher.disconnect();
    process.exit(0);
  });
}

main().catch((e) => { console.error('[OBD] Fatal error:', e); process.exit(1); });
