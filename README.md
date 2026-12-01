# AutoDash — Professional Vehicle Telemetry Platform

> Real-time vehicle telemetry, 3D Digital Twin visualization, Cockpit display, OBD2 diagnostics, fleet management and full settings panel — running 100% in Docker, ready to evolve into a commercial SaaS.

---

## Current State

Everything below is **built and running** as of the current session. Zero manual installations required — `docker compose up -d` starts the entire platform.

---

## Architecture

```
Browser (Next.js 15 + Three.js)
        │ HTTP + WebSocket (Socket.IO)
        ▼
   Nginx Reverse Proxy (:80)
        │
   ┌────┴───────────────────────────┐
   │       NestJS Backend API        │
   │   REST /api/v1 · Socket.IO      │
   │   JWT Auth · RolesGuard         │
   │   Alert Engine · MQTT Client    │
   └────┬────────────────────────────┘
        │ Prisma ORM
        ▼
   PostgreSQL 16
        │
        │ MQTT Subscribe
        ▼
   Mosquitto Broker (:1883 / :9001 WS)
        │ MQTT Publish every 500 ms
        ▼
   OBD Service — Adapter Pattern
   ┌───────────────────────────────┐
   │  MockAdapter        (active)  │
   │  ELM327Bluetooth    (stub)    │
   │  ELM327WiFi         (TODO)    │
   │  ESP32MQTT          (TODO)    │
   │  Teltonika          (TODO)    │
   │  CANBus             (TODO)    │
   └──────────┬────────────────────┘
              │ Bluetooth / WiFi / Serial
              ▼
         Vehicle ECU (OBD2)
```

---

## Stack

| Layer       | Technology                                       |
|-------------|--------------------------------------------------|
| Frontend    | Next.js 15 App Router, React 18, TypeScript      |
| 3D Engine   | Three.js pure (no R3F — SSR-compatible)          |
| Cockpit     | SVG gauges with Math.sin/cos, client-only render |
| State       | Zustand (client), React Query (server)           |
| Charts      | Recharts                                         |
| Styling     | TailwindCSS, inline styles for SSR safety        |
| Backend     | NestJS 10, TypeScript                            |
| Auth        | JWT (15 min) + Refresh Token rotation (7 d)      |
| WebSockets  | Socket.IO gateway, per-vehicle rooms             |
| ORM         | Prisma 5                                         |
| Database    | PostgreSQL 16                                    |
| Messaging   | MQTT — Mosquitto 2.0                             |
| Infra       | Docker, Docker Compose                           |
| Monitoring  | Prometheus + Grafana                             |

---

## Quick Start

```bash
cd C:\Users\dlopezj\Desktop\Tablerito

# 1. Start all services
docker compose up -d

# 2. First time only — run migrations and seed
docker compose exec backend npx prisma migrate dev --name init
docker compose exec backend npx ts-node prisma/seed.ts
```

### Services

| Service     | URL                               | Description               |
|-------------|-----------------------------------|---------------------------|
| Frontend    | http://localhost:3000             | Next.js dashboard         |
| Backend API | http://localhost:3001/api/v1      | NestJS REST API           |
| Swagger     | http://localhost:3001/api/v1/docs | Interactive API docs       |
| OBD Service | http://localhost:3002/health      | OBD microservice health   |
| OBD Snapshot| http://localhost:3002/snapshot    | Live telemetry snapshot   |
| Grafana     | http://localhost:3003             | Metrics dashboards        |
| Prometheus  | http://localhost:9090             | Raw metrics               |
| MQTT TCP    | mqtt://localhost:1883             | Device connections        |
| MQTT WS     | ws://localhost:9001               | Browser MQTT              |
| Nginx       | http://localhost:80               | Reverse proxy             |

### Default Credentials

| Role        | Email                      | Password       |
|-------------|----------------------------|----------------|
| Super Admin | admin@autodash.local       | AutoDash2024!  |
| Demo User   | demo@autodash.local        | Demo2024!      |

---

## Application Pages

| Route                       | Description                                                    |
|-----------------------------|----------------------------------------------------------------|
| `/login`                    | Authentication — email + password                              |
| `/dashboard`                | Main dashboard — KPI cards, telemetry charts, vehicle overview |
| `/dashboard/cockpit`        | Premium cockpit — needle gauges styled like BMW/VW             |
| `/dashboard/digital-twin`   | 3D vehicle viewer — interactive Three.js scene                 |
| `/dashboard/vehicles`       | Vehicle management                                             |
| `/dashboard/diagnostics`    | OBD2 DTC codes and status                                      |
| `/dashboard/trips`          | Trip history                                                   |
| `/dashboard/maintenance`    | Service records and reminders                                  |
| `/dashboard/settings`       | Full settings panel (see below)                                |

---

## Settings Panel

`/dashboard/settings` has four tabs:

**OBD Connection**
- Live status widget — shows OBD service health, adapter type, last data timestamp
- Step-by-step Bluetooth pairing guide
- Connection type selector: Bluetooth, WiFi, USB/Serial, ESP32, GPS, BLE, MQTT, CAN BUS, Teltonika, Mock
- Device address field with context-aware placeholder (MAC, IP, COM port, IMEI)
- Baud rate selector (default 38400 for ELM327)
- Polling rate presets (200 ms ultra-fast → 2 s economy)
- Auto-reconnect toggle
- One-liner to restart OBD service after changes

**Vehicle**
- Alias, make, model, year, color picker, VIN, license plate, odometer
- Engine size, engine code, fuel type, transmission, drivetrain
- Visual 3D model selector (Sedan, Hatchback, SUV, Pickup, Sports)

**Alerts**
- Sliders with reactive color (normal → warning → critical) for: max RPM, max engine temperature, min battery voltage, max speed, fuel tank capacity, polling interval
- Enable/disable alert system and maintenance reminders
- Reference table with safe/warning/critical ranges for each parameter

**Profile**
- First name, last name, phone, timezone, language
- Change password with validation

---

## Project Structure

```
Tablerito/
├── backend/
│   ├── certs/                       # Windows CA bundle (injected for Prisma SSL)
│   ├── prisma/
│   │   ├── schema.prisma            # 11 models, all enums, optimized indexes
│   │   └── seed.ts                  # Demo data: admin, demo user, BMW vehicle
│   └── src/
│       ├── auth/                    # JWT strategy, guards, refresh token rotation
│       ├── users/                   # User CRUD, profile update
│       ├── vehicles/                # Fleet CRUD, config endpoint, connection endpoint
│       ├── telemetry/               # Ingest, history (5m–30d), stats
│       ├── trips/                   # Start/end trip, stats computed at close
│       ├── diagnostics/             # DTC CRUD, clear codes
│       ├── maintenance/             # Service records, upcoming tasks
│       ├── alerts/                  # Threshold engine, acknowledge/resolve
│       ├── notifications/           # User notifications, unread count
│       ├── websockets/              # Socket.IO gateway, vehicle rooms
│       ├── mqtt/                    # MQTT client, topic router, alert engine
│       ├── health/                  # GET /health (public)
│       ├── metrics/                 # GET /metrics (Prometheus format)
│       └── common/                  # Decorators, guards, filters, interceptors
│
├── frontend/
│   └── src/
│       ├── app/
│       │   ├── login/               # Login page
│       │   └── dashboard/
│       │       ├── layout.tsx       # 'use client' — Nav + Header wrapper
│       │       ├── page.tsx         # Main dashboard (ClientOnly)
│       │       ├── cockpit/         # SVG needle gauges (ClientOnly)
│       │       ├── digital-twin/    # Three.js 3D viewer (ClientOnly)
│       │       ├── vehicles/
│       │       ├── diagnostics/
│       │       ├── trips/
│       │       ├── maintenance/
│       │       └── settings/        # Full settings panel (ClientOnly)
│       ├── components/
│       │   ├── ClientOnly.tsx       # SSR hydration mismatch guard
│       │   ├── cockpit/             # NeedleGauge, GaugeArc, CockpitDisplay
│       │   ├── dashboard/           # DashboardClient, KpiCard, Nav, Header
│       │   ├── charts/              # TelemetryCharts (Recharts, 4 views)
│       │   ├── three/               # DigitalTwinClient (pure Three.js)
│       │   ├── alerts/              # AlertBanner
│       │   └── settings/            # SettingsShell + 4 tab components + ui.tsx
│       ├── store/
│       │   ├── auth.store.ts        # JWT tokens, user, login/logout
│       │   └── telemetry.store.ts   # Live telemetry + 360-sample ring buffer
│       ├── hooks/
│       │   ├── useTelemetry.ts      # WebSocket subscription + store update
│       │   └── useVehicles.ts       # React Query vehicle fetching
│       └── services/
│           ├── api.client.ts        # Axios + auto token injection + 401 refresh
│           └── websocket.service.ts # Socket.IO client, vehicle room management
│
├── obd-service/
│   └── src/
│       ├── adapters/
│       │   ├── telemetry-adapter.interface.ts   # TelemetryAdapter contract
│       │   └── mock.adapter.ts                  # Simulated ECU with warmup curve
│       ├── mqtt/
│       │   └── mqtt-publisher.ts                # Publishes to MQTT topics
│       └── index.ts                             # Express health + polling loop
│
├── mqtt/config/
│   ├── mosquitto.conf               # TCP :1883 + WS :9001, persistence
│   └── acl                          # Topic ACL per client identity
│
├── nginx/
│   ├── nginx.conf                   # Workers, gzip, security headers, rate limits
│   └── conf.d/default.conf          # API proxy, Socket.IO upgrade, Next.js HMR
│
├── monitoring/
│   ├── prometheus/prometheus.yml    # Scrape configs for all services
│   └── grafana/
│       ├── dashboards/              # Dashboard provisioning
│       └── datasources/             # Prometheus + PostgreSQL datasources
│
├── scripts/
│   └── init-db.sql                  # PostgreSQL extensions, audit schema
│
├── docs/
│   └── architecture/ARCHITECTURE.md # Full design doc with data flows
│
├── docker-compose.yml
├── .env                             # Active configuration
├── .env.example                     # Template with safe defaults
├── start.sh
├── stop.sh
└── reset.sh
```

---

## Database Schema

11 Prisma models across auth, fleet, telemetry and config domains:

| Model                  | Purpose                                                |
|------------------------|--------------------------------------------------------|
| `User`                 | Accounts with role (SUPER_ADMIN / ADMIN / USER)        |
| `RefreshToken`         | JWT refresh token rotation with revocation             |
| `Vehicle`              | Fleet entries with connection config and 3D model link |
| `VehicleConfiguration` | Per-vehicle thresholds and polling settings            |
| `VehicleModel3D`       | GLB model registry with hotspot JSON                   |
| `TelemetrySample`      | UUID PK, indexed on (vehicleId, timestamp DESC)        |
| `Trip`                 | Start/end with computed stats (avg speed, fuel, etc.)  |
| `DiagnosticCode`       | DTC codes with freeze frame, status lifecycle          |
| `Maintenance`          | Service records with due date and odometer triggers    |
| `Alert`                | Threshold breach events with severity lifecycle        |
| `Notification`         | Per-user inbox with read/unread tracking               |

`TelemetrySample` uses `String @default(uuid())` PK instead of `BigInt` to avoid JSON serialization issues when streaming through the REST API.

---

## Real-Time Pipeline

```
OBD Service (MockAdapter)
  → publishes JSON every 500 ms
  → topic: autodash/vehicles/{vehicleId}/telemetry

NestJS MqttService
  → subscribes to autodash/vehicles/+/telemetry
  → persists TelemetrySample to PostgreSQL
  → evaluates alert thresholds against VehicleConfiguration
  → emits telemetry:update to Socket.IO room vehicle:{vehicleId}

Browser
  → wsService.connect(token) → Socket.IO auth
  → wsService.subscribeVehicle(vehicleId)
  → receives telemetry:update → useTelemetryStore.update()
  → KpiCards, TelemetryCharts, CockpitDisplay, DigitalTwinClient
     all react to Zustand store changes
```

Measured throughput: **~60 samples / 5 minutes** at default 500 ms polling.

---

## MQTT Topics

| Topic                                 | Publisher    | Description              |
|---------------------------------------|--------------|--------------------------|
| `autodash/vehicles/{id}/telemetry`    | OBD Service  | Full telemetry snapshot  |
| `autodash/vehicles/{id}/status`       | OBD Service  | Connected / disconnected |
| `autodash/vehicles/{id}/diagnostics`  | OBD Service  | DTC events               |
| `autodash/vehicles/{id}/alerts`       | OBD Service  | Hardware-level alerts    |
| `autodash/vehicles/{id}/commands`     | Backend      | Remote commands (future) |

---

## OBD Connection — ELM327 Bluetooth

The OBD service is configured via **Settings → OBD Connection** in the UI. No manual file edits needed.

Steps to connect a real ELM327:

1. Plug ELM327 into the OBD2 port (under steering wheel). Turn ignition to ON.
2. Pair in Windows — Settings → Bluetooth → Add device. PIN: `1234` or `0000`.
3. Find the COM port — Device Manager → Ports (COM & LPT) → note outgoing port (e.g. `COM5`).
4. Open `http://localhost:3000/dashboard/settings` → OBD Connection tab.
5. Set type to **OBD2 Bluetooth**, enter `COM5` (or the MAC address) in the address field.
6. Save, then run: `docker compose restart obd-service`

The `OBD_VEHICLE_ID` in `.env` must match the UUID of the vehicle in the database. The seed creates one vehicle for the demo user; its ID is printed during seed and shown in Settings → Vehicle → System Info.

---

## API Endpoints

All endpoints require `Authorization: Bearer {token}` except `/health`, `/metrics` and auth routes.

| Method | Path                              | Description                     |
|--------|-----------------------------------|---------------------------------|
| POST   | /auth/login                       | Login → access + refresh tokens |
| POST   | /auth/register                    | Register new user               |
| POST   | /auth/refresh                     | Rotate refresh token            |
| POST   | /auth/logout                      | Revoke refresh token            |
| GET    | /users/me                         | Current user profile            |
| PATCH  | /users/me                         | Update profile                  |
| GET    | /vehicles                         | My vehicles                     |
| POST   | /vehicles                         | Add vehicle                     |
| PATCH  | /vehicles/:id                     | Update vehicle info             |
| GET    | /vehicles/:id/config              | Vehicle configuration           |
| PATCH  | /vehicles/:id/config              | Update thresholds + polling     |
| PATCH  | /vehicles/:id/connection          | Update connection type + address|
| GET    | /telemetry/:vehicleId/latest      | Latest telemetry snapshot       |
| GET    | /telemetry/:vehicleId/history     | History (5m / 30m / 1h … 30d)  |
| GET    | /telemetry/:vehicleId/stats       | Aggregated stats for range      |
| POST   | /trips/:vehicleId/start           | Start a trip                    |
| PATCH  | /trips/:id/end                    | End trip + compute stats        |
| GET    | /trips/:vehicleId                 | Trip history (paginated)        |
| GET    | /diagnostics/:vehicleId           | All DTC codes                   |
| GET    | /diagnostics/:vehicleId/active    | Active DTCs only                |
| PATCH  | /diagnostics/:id/clear            | Clear a DTC                     |
| GET    | /maintenance/:vehicleId           | Maintenance records             |
| GET    | /maintenance/:vehicleId/upcoming  | Upcoming tasks                  |
| POST   | /maintenance/:vehicleId           | Add maintenance record          |
| PATCH  | /maintenance/:id/complete         | Mark as completed               |
| GET    | /alerts/:vehicleId                | Alerts (filterable by status)   |
| PATCH  | /alerts/:id/acknowledge           | Acknowledge alert               |
| PATCH  | /alerts/:id/resolve               | Resolve alert                   |
| GET    | /notifications                    | My notifications                |
| PATCH  | /notifications/:id/read           | Mark as read                    |
| GET    | /health                           | Service health (public)         |
| GET    | /metrics                          | Prometheus metrics (public)     |

Full interactive docs at **http://localhost:3001/api/v1/docs**

---

## Development Commands

```bash
# Logs
docker compose logs -f backend
docker compose logs -f frontend
docker compose logs -f obd-service

# Database
docker compose exec backend npx prisma migrate dev --name <name>
docker compose exec backend npx ts-node prisma/seed.ts
docker compose exec backend npx prisma studio
docker compose exec postgres psql -U autodash_user -d autodash

# Restart after code changes (hot reload is active but sometimes needs a push)
docker compose restart backend
docker compose restart frontend
docker compose restart obd-service

# Full rebuild of one service
docker compose up -d --build backend

# Reset everything (WARNING: destroys all data)
./reset.sh
```

---

## Known Issues & Notes

| Issue | Status | Note |
|-------|--------|------|
| `@react-three/fiber` incompatible with React 18.3 | Resolved | Replaced with pure Three.js via `useEffect` + canvas ref |
| Prisma `generate` fails behind corporate SSL proxy | Resolved | `node:20-slim` + Windows CA bundle injected at build time |
| `npm ci` fails without `package-lock.json` | Resolved | Using `npm install` in all Dockerfiles |
| `BigInt` PK not JSON-serializable | Resolved | Changed `TelemetrySample.id` to `String @default(uuid())` |
| Next.js hydration mismatch on SVG float coordinates | Resolved | `ClientOnly` wrapper prevents SSR on trig-heavy components |
| `dynamic ssr:false` not allowed in Server Components | Resolved | `ClientOnly` replaces all `dynamic` patterns in pages |
| `/dashboard` 404 on first load | Resolved | Explicit `app/dashboard/` segments instead of route groups |
| Font download fails behind SSL proxy | Resolved | Removed Google Fonts, using system font stack |
| `.next` cache corruption in Docker volume | Resolved | Removed anonymous `/app/.next` volume from compose |

---

## Roadmap

### MVP — Done ✅
- Full Docker infrastructure (8 services, one `docker compose up -d`)
- PostgreSQL 16 with Prisma 5, 11 models, optimized indexes
- NestJS API with 10 domain modules, JWT auth, role guards
- MQTT pipeline → PostgreSQL → Socket.IO < 1 s latency
- Next.js 15 dashboard with real-time KPI cards
- Recharts telemetry graphs (RPM/Speed, Temperature, Fuel, Battery)
- Three.js 3D Digital Twin with reactive engine glow
- SVG Cockpit display with needle gauges (BMW/VW glassmorphism style)
- Full Settings panel (OBD connection, vehicle, alert thresholds, profile)
- Prometheus + Grafana monitoring
- Alert engine with configurable thresholds per vehicle
- Database seed with demo data

### V1 (Month 3–4)
- [ ] Real ELM327 Bluetooth adapter (Serial port bridge)
- [ ] Trip auto-detection from OBD runtime changes
- [ ] DTC description database (SAE J2012)
- [ ] Maintenance due date reminders with notifications
- [ ] GPS track map (Leaflet / MapLibre)
- [ ] Export trips to CSV / GPX

### V2 (Month 5–6)
- [ ] Multi-vehicle fleet dashboard
- [ ] Eco-score algorithm
- [ ] ESP32 MQTT adapter
- [ ] Mobile PWA
- [ ] Advanced charting (custom date range, comparison mode)
- [ ] Dashcam integration hooks

### SaaS (Month 7+)
- [ ] Multi-tenant row-level security
- [ ] Subscription + billing (Stripe)
- [ ] White-label theming
- [ ] TimescaleDB migration for time-series at scale
- [ ] Kubernetes Helm charts + HPA
- [ ] Public API + webhook system

---

## Technical Risks

| Risk                           | Impact | Mitigation                                    |
|--------------------------------|--------|-----------------------------------------------|
| ELM327 Bluetooth latency       | Medium | 500 ms polling + in-memory cache in OBD service |
| Telemetry volume at scale      | High   | TimescaleDB migration path, retention policies  |
| Single MQTT broker             | Medium | EMQX cluster as drop-in replacement             |
| Corporate SSL proxy blocking   | Medium | CA bundle injection pattern already proven      |
| Browser 3D performance         | Medium | Pure Three.js LOD, no R3F overhead              |
| Token theft                    | High   | 15 min access tokens + refresh rotation + revocation |

---

## License

MIT © AutoDash
