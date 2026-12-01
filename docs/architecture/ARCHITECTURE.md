# AutoDash — System Architecture

---

## 1. Architecture Principles

| Principle | Implementation |
|-----------|---------------|
| Domain-Driven Design | Bounded contexts per module (auth, vehicles, telemetry…) |
| Adapter Pattern | All hardware abstracted behind `TelemetryAdapter` interface |
| Event-Driven | MQTT as internal message bus between services |
| 12-Factor App | Config via env, stateless processes, dev/prod parity |
| Defense in Depth | CORS + rate limiting + JWT + RolesGuard + ownership checks |
| Observable | Prometheus metrics on every service, structured JSON logs |

---

## 2. Component Responsibilities

### Frontend (Next.js 15)
- Server Components for initial render performance
- Client Components only where real-time interactivity is required
- Zustand for ephemeral UI state (telemetry current value, connection status)
- React Query for server state (vehicles, trips, diagnostics) with cache
- Socket.IO client subscribes to vehicle telemetry rooms
- Three.js/R3F renders the 3D digital twin with live glow effects driven by telemetry values

### Backend (NestJS)
- Versioned REST API under `/api/v1`
- Global guards: `JwtAuthGuard` → `RolesGuard` → resource ownership
- MQTT subscriber routes incoming messages to persistence + WebSocket broadcast
- WebSocket gateway maintains per-vehicle rooms; clients subscribe/unsubscribe
- Alert engine evaluates thresholds on every telemetry frame
- Prometheus metrics exposed at `/metrics`

### OBD Service
- Standalone Node.js microservice
- Runs a polling loop at configurable interval (default 500 ms)
- Publishes `TelemetrySnapshot` to MQTT topic `autodash/vehicles/{id}/telemetry`
- In-memory cache (NodeCache) holds last known values during brief disconnections
- Express HTTP server on port 3002 for health, snapshot, and metrics endpoints
- Swappable adapter: set `OBD_ADAPTER_TYPE=mock` for development without hardware

### MQTT Broker (Mosquitto)
- Decouples OBD hardware service from API
- Two listeners: TCP/1883 (device clients) and WS/9001 (future browser MQTT)
- ACL enforces topic-level permissions per client identity

---

## 3. Data Flow

```
1. OBD Service polls ELM327 every 500ms
2. OBD Service publishes JSON to: autodash/vehicles/{id}/telemetry
3. NestJS MQTT client receives message
4. NestJS persists TelemetrySample to PostgreSQL
5. NestJS broadcasts to Socket.IO room: vehicle:{id}
6. Browser receives 'telemetry:update' event
7. Zustand store updates current telemetry
8. React components re-render KPI cards + charts
9. Three.js scene updates glow effects, RPM animations
```

---

## 4. Database Design

### Key optimisation decisions

**TelemetrySample** uses `BigInt` auto-increment primary key for insert speed.
Compound index on `(vehicleId, timestamp DESC)` supports the most common query pattern
(latest N samples for vehicle X in time range Y).

**Partitioning strategy** (V2+): Partition `telemetry_samples` by month using
PostgreSQL declarative partitioning or migrate to TimescaleDB hypertables.

**Retention policy** (V2+): Archive samples older than 90 days to cold storage,
keep aggregated hourly statistics in `telemetry_hourly_stats` materialized view.

### Entity relationships

```
User (1) ──< Vehicle (many)
Vehicle (1) ──< TelemetrySample (many, BigInt PK)
Vehicle (1) ──< Trip (many)
Vehicle (1) ──< DiagnosticCode (many)
Vehicle (1) ──< Maintenance (many)
Vehicle (1) ──< Alert (many)
Vehicle (1) ── VehicleConfiguration (1:1)
Vehicle (many) >── VehicleModel3D (1)
User (1) ──< Notification (many)
User (1) ──< RefreshToken (many)
```

---

## 5. Security Architecture

### Authentication flow
```
POST /auth/login → 200 { accessToken (15m), refreshToken (7d UUID) }
Every API request → Authorization: Bearer {accessToken}
JWT expiry → POST /auth/refresh → rotate refreshToken → new pair
Logout → revoke refreshToken in DB (revokedAt = NOW())
```

### Authorization layers
1. `JwtAuthGuard` — validates JWT, loads user from DB
2. `RolesGuard` — checks `@Roles()` decorator with hierarchy (SUPER_ADMIN > ADMIN > USER)
3. Service layer — resource ownership check (`vehicle.userId !== user.id` → 403)

### MQTT security
Development: `allow_anonymous true` for simplicity.
Production: enable password file and ACL with per-client topic grants.

---

## 6. Scalability Path

```
Phase 1 — Single server (current)
  Single Docker Compose stack on one VPS
  Vertical scaling only

Phase 2 — Managed services
  PostgreSQL → AWS RDS Multi-AZ
  MQTT → EMQX Cloud (clustered)
  Redis for session/cache layer
  ECS Fargate for backend + obd-service

Phase 3 — Kubernetes
  Helm charts per service
  HPA on backend replicas
  StatefulSet for Prometheus/Grafana
  TimescaleDB for telemetry time-series
  Istio service mesh for mTLS

Phase 4 — SaaS multi-tenant
  Row-level security on all tenant tables
  Tenant routing via subdomain or JWT claim
  Stripe billing integration
  Usage metering per vehicle per day
```

---

## 7. Observability

### Metrics (Prometheus)
- `autodash_http_duration_seconds` — request latency histogram
- `autodash_telemetry_messages_total` — MQTT messages processed counter
- `obd_connected{vehicle}` — per-vehicle connection gauge
- Node.js default metrics (heap, GC, event loop lag)

### Logging
- Structured JSON logs (NestJS built-in logger)
- Log levels: error / warn / log / debug / verbose
- Correlation IDs on HTTP requests via `LoggingInterceptor`
- Aggregation ready for Loki or ELK stack

### Alerting (Grafana)
- Backend unhealthy for > 30s
- Database query latency > 500ms
- OBD service disconnected > 60s
- Telemetry message rate drops to 0

---

## 8. API Conventions

- Base URL: `/api/v1`
- Authentication: `Authorization: Bearer {token}`
- Pagination: `?page=1&limit=20` → `{ data, total, page, limit, totalPages }`
- Error format: `{ statusCode, timestamp, path, message, details? }`
- Health: `GET /health` (public) → `{ status, timestamp, services }`
- Metrics: `GET /metrics` (public, Prometheus format)
- Docs: `GET /api/v1/docs` (Swagger UI)
