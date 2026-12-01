"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AppModule = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const throttler_1 = require("@nestjs/throttler");
const core_1 = require("@nestjs/core");
const database_module_1 = require("./database/database.module");
const auth_module_1 = require("./auth/auth.module");
const users_module_1 = require("./users/users.module");
const vehicles_module_1 = require("./vehicles/vehicles.module");
const telemetry_module_1 = require("./telemetry/telemetry.module");
const trips_module_1 = require("./trips/trips.module");
const diagnostics_module_1 = require("./diagnostics/diagnostics.module");
const maintenance_module_1 = require("./maintenance/maintenance.module");
const alerts_module_1 = require("./alerts/alerts.module");
const notifications_module_1 = require("./notifications/notifications.module");
const websockets_module_1 = require("./websockets/websockets.module");
const mqtt_module_1 = require("./mqtt/mqtt.module");
const health_module_1 = require("./health/health.module");
const metrics_module_1 = require("./metrics/metrics.module");
const jwt_auth_guard_1 = require("./auth/guards/jwt-auth.guard");
const roles_guard_1 = require("./common/guards/roles.guard");
const logging_interceptor_1 = require("./common/interceptors/logging.interceptor");
const all_exceptions_filter_1 = require("./common/filters/all-exceptions.filter");
let AppModule = class AppModule {
};
exports.AppModule = AppModule;
exports.AppModule = AppModule = __decorate([
    (0, common_1.Module)({
        imports: [
            config_1.ConfigModule.forRoot({ isGlobal: true }),
            throttler_1.ThrottlerModule.forRootAsync({
                inject: [config_1.ConfigService],
                useFactory: (cfg) => [
                    {
                        ttl: cfg.get('THROTTLE_TTL', 60) * 1000,
                        limit: cfg.get('THROTTLE_LIMIT', 100),
                    },
                ],
            }),
            database_module_1.DatabaseModule,
            auth_module_1.AuthModule,
            users_module_1.UsersModule,
            vehicles_module_1.VehiclesModule,
            telemetry_module_1.TelemetryModule,
            trips_module_1.TripsModule,
            diagnostics_module_1.DiagnosticsModule,
            maintenance_module_1.MaintenanceModule,
            alerts_module_1.AlertsModule,
            notifications_module_1.NotificationsModule,
            websockets_module_1.WebsocketsModule,
            mqtt_module_1.MqttModule,
            health_module_1.HealthModule,
            metrics_module_1.MetricsModule,
        ],
        providers: [
            { provide: core_1.APP_GUARD, useClass: jwt_auth_guard_1.JwtAuthGuard },
            { provide: core_1.APP_GUARD, useClass: roles_guard_1.RolesGuard },
            { provide: core_1.APP_INTERCEPTOR, useClass: logging_interceptor_1.LoggingInterceptor },
            { provide: core_1.APP_FILTER, useClass: all_exceptions_filter_1.AllExceptionsFilter },
        ],
    })
], AppModule);
//# sourceMappingURL=app.module.js.map