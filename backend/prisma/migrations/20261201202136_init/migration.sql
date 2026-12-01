-- CreateEnum
CREATE TYPE "Role" AS ENUM ('SUPER_ADMIN', 'ADMIN', 'USER');

-- CreateEnum
CREATE TYPE "FuelType" AS ENUM ('GASOLINE', 'DIESEL', 'HYBRID', 'ELECTRIC', 'LPG', 'CNG', 'HYDROGEN');

-- CreateEnum
CREATE TYPE "TripStatus" AS ENUM ('ACTIVE', 'COMPLETED', 'CANCELLED');

-- CreateEnum
CREATE TYPE "AlertSeverity" AS ENUM ('INFO', 'WARNING', 'CRITICAL');

-- CreateEnum
CREATE TYPE "AlertStatus" AS ENUM ('ACTIVE', 'ACKNOWLEDGED', 'RESOLVED');

-- CreateEnum
CREATE TYPE "MaintenanceStatus" AS ENUM ('PENDING', 'COMPLETED', 'OVERDUE', 'SCHEDULED');

-- CreateEnum
CREATE TYPE "MaintenanceType" AS ENUM ('OIL_CHANGE', 'FILTER_AIR', 'FILTER_OIL', 'FILTER_FUEL', 'FILTER_CABIN', 'BRAKE_PADS', 'BRAKE_ROTORS', 'BATTERY', 'TIRES_ROTATION', 'TIRES_REPLACEMENT', 'TIMING_BELT', 'SPARK_PLUGS', 'COOLANT_FLUSH', 'TRANSMISSION_FLUID', 'WHEEL_ALIGNMENT', 'GENERAL_INSPECTION', 'CUSTOM');

-- CreateEnum
CREATE TYPE "DiagnosticCodeStatus" AS ENUM ('ACTIVE', 'PENDING', 'HISTORY', 'CLEARED');

-- CreateEnum
CREATE TYPE "NotificationType" AS ENUM ('ALERT', 'MAINTENANCE', 'TRIP', 'SYSTEM', 'DIAGNOSTIC');

-- CreateEnum
CREATE TYPE "ConnectionType" AS ENUM ('OBD2_BLUETOOTH', 'OBD2_WIFI', 'OBD2_USB', 'ESP32_MQTT', 'GPS_TRACKER', 'DASHCAM', 'BLE_SENSOR', 'MQTT_GENERIC', 'CAN_BUS', 'TELTONIKA', 'SIMULATED');

-- CreateTable
CREATE TABLE "users" (
    "id" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "password" TEXT NOT NULL,
    "firstName" TEXT NOT NULL,
    "lastName" TEXT NOT NULL,
    "role" "Role" NOT NULL DEFAULT 'USER',
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "isEmailVerified" BOOLEAN NOT NULL DEFAULT false,
    "avatarUrl" TEXT,
    "phone" TEXT,
    "timezone" TEXT NOT NULL DEFAULT 'UTC',
    "locale" TEXT NOT NULL DEFAULT 'en',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "lastLoginAt" TIMESTAMP(3),

    CONSTRAINT "users_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "refresh_tokens" (
    "id" TEXT NOT NULL,
    "token" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "expiresAt" TIMESTAMP(3) NOT NULL,
    "revokedAt" TIMESTAMP(3),
    "ipAddress" TEXT,
    "userAgent" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "refresh_tokens_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "vehicles" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "alias" TEXT NOT NULL,
    "make" TEXT NOT NULL,
    "model" TEXT NOT NULL,
    "year" INTEGER NOT NULL,
    "vin" TEXT,
    "licensePlate" TEXT,
    "color" TEXT,
    "engineSize" DOUBLE PRECISION,
    "engineCode" TEXT,
    "fuelType" "FuelType" NOT NULL DEFAULT 'GASOLINE',
    "transmission" TEXT,
    "drivetrain" TEXT,
    "model3dType" TEXT NOT NULL DEFAULT 'sedan',
    "model3dId" TEXT,
    "connectionType" "ConnectionType" NOT NULL DEFAULT 'OBD2_BLUETOOTH',
    "deviceAddress" TEXT,
    "devicePort" INTEGER,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "isConnected" BOOLEAN NOT NULL DEFAULT false,
    "lastSeenAt" TIMESTAMP(3),
    "odometerKm" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "vehicles_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "telemetry_samples" (
    "id" BIGSERIAL NOT NULL,
    "vehicleId" TEXT NOT NULL,
    "timestamp" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "source" TEXT NOT NULL DEFAULT 'obd2',
    "speed" DOUBLE PRECISION,
    "rpm" DOUBLE PRECISION,
    "engineTemp" DOUBLE PRECISION,
    "intakeTemp" DOUBLE PRECISION,
    "engineLoad" DOUBLE PRECISION,
    "throttlePos" DOUBLE PRECISION,
    "mafFlow" DOUBLE PRECISION,
    "manifoldPress" DOUBLE PRECISION,
    "timingAdvance" DOUBLE PRECISION,
    "fuelLevel" DOUBLE PRECISION,
    "fuelInstant" DOUBLE PRECISION,
    "fuelAverage" DOUBLE PRECISION,
    "shortFuelTrim" DOUBLE PRECISION,
    "longFuelTrim" DOUBLE PRECISION,
    "batteryVoltage" DOUBLE PRECISION,
    "checkEngine" BOOLEAN NOT NULL DEFAULT false,
    "dtcCount" INTEGER NOT NULL DEFAULT 0,
    "latitude" DOUBLE PRECISION,
    "longitude" DOUBLE PRECISION,
    "altitude" DOUBLE PRECISION,
    "gpsSpeed" DOUBLE PRECISION,
    "gpsBearing" DOUBLE PRECISION,
    "runtimeSeconds" INTEGER,

    CONSTRAINT "telemetry_samples_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "trips" (
    "id" TEXT NOT NULL,
    "vehicleId" TEXT NOT NULL,
    "status" "TripStatus" NOT NULL DEFAULT 'ACTIVE',
    "startAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "endAt" TIMESTAMP(3),
    "distanceKm" DOUBLE PRECISION,
    "durationSeconds" INTEGER,
    "avgSpeedKmh" DOUBLE PRECISION,
    "maxSpeedKmh" DOUBLE PRECISION,
    "avgRpm" DOUBLE PRECISION,
    "maxRpm" DOUBLE PRECISION,
    "avgEngineTemp" DOUBLE PRECISION,
    "maxEngineTemp" DOUBLE PRECISION,
    "fuelUsedL" DOUBLE PRECISION,
    "avgFuelL100km" DOUBLE PRECISION,
    "startLat" DOUBLE PRECISION,
    "startLng" DOUBLE PRECISION,
    "endLat" DOUBLE PRECISION,
    "endLng" DOUBLE PRECISION,
    "ecoScore" DOUBLE PRECISION,
    "notes" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "trips_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "diagnostic_codes" (
    "id" TEXT NOT NULL,
    "vehicleId" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "status" "DiagnosticCodeStatus" NOT NULL DEFAULT 'ACTIVE',
    "severity" "AlertSeverity" NOT NULL DEFAULT 'WARNING',
    "freezeFrame" JSONB,
    "firstSeenAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "lastSeenAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "clearedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "diagnostic_codes_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "maintenances" (
    "id" TEXT NOT NULL,
    "vehicleId" TEXT NOT NULL,
    "type" "MaintenanceType" NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT,
    "status" "MaintenanceStatus" NOT NULL DEFAULT 'PENDING',
    "dueDate" TIMESTAMP(3),
    "dueOdometerKm" DOUBLE PRECISION,
    "completedAt" TIMESTAMP(3),
    "completedOdometerKm" DOUBLE PRECISION,
    "costAmount" DOUBLE PRECISION,
    "costCurrency" TEXT NOT NULL DEFAULT 'USD',
    "shopName" TEXT,
    "shopAddress" TEXT,
    "technicianName" TEXT,
    "invoiceUrl" TEXT,
    "notes" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "maintenances_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "alerts" (
    "id" TEXT NOT NULL,
    "vehicleId" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "message" TEXT NOT NULL,
    "severity" "AlertSeverity" NOT NULL,
    "status" "AlertStatus" NOT NULL DEFAULT 'ACTIVE',
    "triggerKey" TEXT,
    "triggerValue" DOUBLE PRECISION,
    "threshold" DOUBLE PRECISION,
    "acknowledgedAt" TIMESTAMP(3),
    "resolvedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "alerts_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "notifications" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "type" "NotificationType" NOT NULL,
    "title" TEXT NOT NULL,
    "message" TEXT NOT NULL,
    "isRead" BOOLEAN NOT NULL DEFAULT false,
    "linkType" TEXT,
    "linkId" TEXT,
    "metadata" JSONB,
    "readAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "notifications_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "vehicle_models_3d" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "description" TEXT,
    "glbPath" TEXT NOT NULL,
    "thumbnailPath" TEXT,
    "hotspots" JSONB NOT NULL DEFAULT '[]',
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "vehicle_models_3d_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "vehicle_configurations" (
    "id" TEXT NOT NULL,
    "vehicleId" TEXT NOT NULL,
    "maxRpm" DOUBLE PRECISION NOT NULL DEFAULT 6500,
    "maxEngineTemp" DOUBLE PRECISION NOT NULL DEFAULT 110,
    "minBatteryVoltage" DOUBLE PRECISION NOT NULL DEFAULT 12.0,
    "maxSpeed" DOUBLE PRECISION NOT NULL DEFAULT 200,
    "enabledPids" TEXT[] DEFAULT ARRAY['010C', '010D', '0105', '010F', '0142', '0104', '0111', '0110']::TEXT[],
    "pollingIntervalMs" INTEGER NOT NULL DEFAULT 500,
    "fuelTankLiters" DOUBLE PRECISION NOT NULL DEFAULT 50,
    "enableAlerts" BOOLEAN NOT NULL DEFAULT true,
    "enableMaintenanceReminders" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "vehicle_configurations_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "users_email_key" ON "users"("email");

-- CreateIndex
CREATE INDEX "users_email_idx" ON "users"("email");

-- CreateIndex
CREATE UNIQUE INDEX "refresh_tokens_token_key" ON "refresh_tokens"("token");

-- CreateIndex
CREATE INDEX "refresh_tokens_userId_idx" ON "refresh_tokens"("userId");

-- CreateIndex
CREATE INDEX "refresh_tokens_token_idx" ON "refresh_tokens"("token");

-- CreateIndex
CREATE UNIQUE INDEX "vehicles_vin_key" ON "vehicles"("vin");

-- CreateIndex
CREATE INDEX "vehicles_userId_idx" ON "vehicles"("userId");

-- CreateIndex
CREATE INDEX "vehicles_vin_idx" ON "vehicles"("vin");

-- CreateIndex
CREATE INDEX "telemetry_samples_vehicleId_timestamp_idx" ON "telemetry_samples"("vehicleId", "timestamp" DESC);

-- CreateIndex
CREATE INDEX "telemetry_samples_timestamp_idx" ON "telemetry_samples"("timestamp");

-- CreateIndex
CREATE INDEX "trips_vehicleId_startAt_idx" ON "trips"("vehicleId", "startAt" DESC);

-- CreateIndex
CREATE INDEX "trips_status_idx" ON "trips"("status");

-- CreateIndex
CREATE INDEX "diagnostic_codes_vehicleId_status_idx" ON "diagnostic_codes"("vehicleId", "status");

-- CreateIndex
CREATE INDEX "diagnostic_codes_code_idx" ON "diagnostic_codes"("code");

-- CreateIndex
CREATE INDEX "maintenances_vehicleId_status_idx" ON "maintenances"("vehicleId", "status");

-- CreateIndex
CREATE INDEX "maintenances_dueDate_idx" ON "maintenances"("dueDate");

-- CreateIndex
CREATE INDEX "alerts_vehicleId_status_idx" ON "alerts"("vehicleId", "status");

-- CreateIndex
CREATE INDEX "alerts_severity_idx" ON "alerts"("severity");

-- CreateIndex
CREATE INDEX "alerts_createdAt_idx" ON "alerts"("createdAt" DESC);

-- CreateIndex
CREATE INDEX "notifications_userId_isRead_idx" ON "notifications"("userId", "isRead");

-- CreateIndex
CREATE INDEX "notifications_createdAt_idx" ON "notifications"("createdAt" DESC);

-- CreateIndex
CREATE UNIQUE INDEX "vehicle_models_3d_slug_key" ON "vehicle_models_3d"("slug");

-- CreateIndex
CREATE UNIQUE INDEX "vehicle_configurations_vehicleId_key" ON "vehicle_configurations"("vehicleId");

-- AddForeignKey
ALTER TABLE "refresh_tokens" ADD CONSTRAINT "refresh_tokens_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "vehicles" ADD CONSTRAINT "vehicles_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "vehicles" ADD CONSTRAINT "vehicles_model3dId_fkey" FOREIGN KEY ("model3dId") REFERENCES "vehicle_models_3d"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "telemetry_samples" ADD CONSTRAINT "telemetry_samples_vehicleId_fkey" FOREIGN KEY ("vehicleId") REFERENCES "vehicles"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "trips" ADD CONSTRAINT "trips_vehicleId_fkey" FOREIGN KEY ("vehicleId") REFERENCES "vehicles"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "diagnostic_codes" ADD CONSTRAINT "diagnostic_codes_vehicleId_fkey" FOREIGN KEY ("vehicleId") REFERENCES "vehicles"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "maintenances" ADD CONSTRAINT "maintenances_vehicleId_fkey" FOREIGN KEY ("vehicleId") REFERENCES "vehicles"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "alerts" ADD CONSTRAINT "alerts_vehicleId_fkey" FOREIGN KEY ("vehicleId") REFERENCES "vehicles"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "notifications" ADD CONSTRAINT "notifications_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "vehicle_configurations" ADD CONSTRAINT "vehicle_configurations_vehicleId_fkey" FOREIGN KEY ("vehicleId") REFERENCES "vehicles"("id") ON DELETE CASCADE ON UPDATE CASCADE;
