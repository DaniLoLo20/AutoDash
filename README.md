# AutoDash — Professional Vehicle Telemetry Platform

> Real-time vehicle telemetry, 3D Digital Twin visualization, OBD2 diagnostics, and fleet management — ready to evolve into a commercial SaaS.

---

## Architecture Overview

```
Browser (Next.js 15 + Three.js)
        │ HTTP + WebSocket (Socket.IO)
        ▼
   Nginx Reverse Proxy
        │
   ┌────┴───────────────────────┐
   │      NestJS Backend API     │
   │  REST + WebSocket Gateway   │
   │  JWT Auth · Guards · CQRS  │
   └────┬───────────────────────┘
        │ MQTT Subscribe
        ▼
  Mosquitto Broker (MQTT)
        │ MQTT Publish
        ▼
   OBD Service (Adapter Pattern)
   ┌────────────────────────────┐
   │  MockAdapter (dev)         │
   │  ELM327BluetoothAdapter    │
   │  ELM327WifiAdapter (TODO)  │
   │  ESP32MqttAdapter  (TODO)  │
   │  TeltonikaAdapter  (TODO)  │
   └────────┬───────────────────┘
            │ Bluetooth / WiFi / UART
            ▼
       Vehicle ECU (OBD2)
```

---

## Stack

| Layer        | Technology                        |
|--------------|-----------------------------------|
| Frontend     | Next.js 15, React 18, TypeScript  |
| 3D Viewer    | Three.js, React Three Fiber, Drei |
| State        | Zustand, React Query              |
| Charts       | Recharts                          |
| Styling      | TailwindCSS, shadcn/ui            |
| Backend      | NestJS 10, TypeScript             |
| Auth         | JWT + Refresh Token Rotation      |
| WebSockets   | Socket.IO                         |
| ORM          | Prisma 5                          |
| Database     | PostgreSQL 16                     |
| Messaging    | MQTT (Mosquitto 2.0)              |
| Infra        | Docker, Docker Compose            |
| Monitoring   | Prometheus + Grafana              |

---

## Quick Start

```bash
cd C:\Users\dlopezj\Desktop\Tablerito

# Start everything
docker compose up -d

# Or use the helper script (Linux/Mac/WSL)
./start.sh
```

### Services

| Service     | URL                                |
|-------------|------------------------------------|
| Frontend    | http://localhost:3000              |
| Backend API | http://localhost:3001/api/v1       |
| Swagger     | http://localhost:3001/api/v1/docs  |
| Grafana     | http://localhost:3003              |
| Prometheus  | http://localhost:9090              |
| MQTT TCP    | mqtt://localhost:1883              |
| MQTT WS     | ws://localhost:9001                |

**Default credentials**
- Super Admin: `admin@autodash.local` / `AutoDash2024!`
- Demo User:   `demo@autodash.local`  / `Demo2024!`

---

## Project Structure

```
Tablerito/
├── backend/                 # NestJS API
│   ├── src/
│   │   ├── auth/            # JWT, guards, strategies
│   │   ├── users/           # User management
│   │   ├── vehicles/        # Fleet management
│   │   ├── telemetry/       # Data ingestion & queries
│   │   ├── trips/           # Trip recording
│   │   ├── diagnostics/     # DTC codes
│   │   ├── maintenance/     # Service records
│   │   ├── alerts/          # Alert engine
│   │   ├── websockets/      # Socket.IO gateway
│   │   ├── mqtt/            # MQTT client & router
│   │   ├── health/          # Health endpoint
│   │   ├── metrics/         # Prometheus metrics
│   │   └── common/          # Shared decorators, guards, filters
│   └── prisma/              # Schema + seed
│
├── frontend/                # Next.js 15
│   └── src/
│       ├── app/             # App Router pages
│       ├── components/      # UI + Dashboard + Charts + 3D
│       ├── store/           # Zustand stores
│       ├── hooks/           # Custom hooks
│       └── services/        # API + WebSocket clients
│
├── obd-service/             # OBD2 microservice
│   └── src/
│       ├── adapters/        # Adapter interface + implementations
│       ├── mqtt/            # MQTT publisher
│       └── index.ts         # HTTP health + polling loop
│
├── mqtt/                    # Mosquitto configuration
├── nginx/                   # Reverse proxy
├── monitoring/              # Prometheus + Grafana
├── scripts/                 # DB init + utilities
├── docs/                    # Architecture docs
├── docker-compose.yml
├── .env
└── .env.example
```

---

## Development Commands

```bash
# View logs
docker compose logs -f backend
docker compose logs -f frontend
docker compose logs -f obd-service

# Run database migrations
docker compose exec backend npx prisma migrate dev --name init

# Seed the database
docker compose exec backend npx prisma db seed

# Open Prisma Studio
docker compose exec backend npx prisma studio

# Access PostgreSQL
docker compose exec postgres psql -U autodash_user -d autodash

# Restart a service after code changes
docker compose restart backend

# Rebuild a service
docker compose up -d --build backend
```

---

## OBD2 Adapter Pattern

The OBD service uses an adapter pattern so the data source can be swapped:

```typescript
interface TelemetryAdapter {
  connect(): Promise<void>;
  disconnect(): Promise<void>;
  isConnected(): boolean;
  readSnapshot(): Promise<TelemetrySnapshot>;
  getStatus(): AdapterStatus;
  onDisconnect(handler: () => void): void;
  onError(handler: (err: Error) => void): void;
}
```

**Existing adapters:**
- `MockAdapter` — simulated ECU data for development
- `ELM327BluetoothAdapter` — _(stub, ready to implement)_

**Future adapters (drop-in replacement):**
- ELM327 WiFi, ESP32 MQTT, GPS NMEA, Teltonika, BLE sensors, CAN BUS

---

## Telemetry MQTT Topics

| Topic                              | Direction | Description            |
|------------------------------------|-----------|------------------------|
| `autodash/vehicles/{id}/telemetry` | Publish   | 500ms telemetry frames |
| `autodash/vehicles/{id}/status`    | Publish   | Connection status      |
| `autodash/vehicles/{id}/diagnostics` | Publish | DTC events            |
| `autodash/vehicles/{id}/alerts`    | Publish   | Hardware alerts        |
| `autodash/vehicles/{id}/commands`  | Subscribe | Remote commands        |

---

## Roadmap

### MVP (Month 1–2)
- [x] Monorepo + Docker infrastructure
- [x] PostgreSQL + Prisma schema
- [x] NestJS API (auth, vehicles, telemetry, trips, diagnostics, maintenance, alerts)
- [x] JWT + refresh token rotation
- [x] MQTT broker + OBD service (mock adapter)
- [x] WebSocket real-time telemetry pipeline
- [x] Next.js 15 dashboard with Zustand + React Query
- [x] 3D Digital Twin viewer (Three.js + R3F)
- [x] Recharts telemetry graphs
- [x] Prometheus + Grafana monitoring
- [ ] Run `prisma migrate dev` to create tables
- [ ] Connect real ELM327 device

### V1 (Month 3–4)
- [ ] Trip auto-detection from OBD runtime
- [ ] DTC code database (SAE J2012 descriptions)
- [ ] Maintenance due reminders
- [ ] Alert notification system (email/push)
- [ ] Mobile-responsive dashboard improvements
- [ ] GPS track visualization on map
- [ ] Export trips to CSV/GPX

### V2 (Month 5–6)
- [ ] Multi-vehicle fleet view
- [ ] Advanced eco-score algorithm
- [ ] Real ELM327 Bluetooth adapter implementation
- [ ] ESP32 MQTT adapter
- [ ] Dashcam integration hooks
- [ ] Progressive Web App (PWA)

### SaaS (Month 7+)
- [ ] Multi-tenant isolation (row-level security)
- [ ] Subscription + billing (Stripe)
- [ ] White-label configuration
- [ ] TimescaleDB migration for time-series at scale
- [ ] Kubernetes Helm charts
- [ ] API marketplace for third-party integrations

---

## Technical Risks

| Risk | Impact | Mitigation |
|------|--------|-----------|
| ELM327 Bluetooth latency | Medium | Polling optimization, local cache |
| Telemetry volume at scale | High | TimescaleDB, data retention policies |
| Browser 3D performance | Medium | LOD models, R3F performance mode |
| MQTT broker single point | Medium | EMQX cluster migration path |
| Token security | High | Short-lived access tokens, refresh rotation |

---

## License

MIT © AutoDash
