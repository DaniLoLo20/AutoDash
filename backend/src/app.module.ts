import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { ThrottlerModule } from '@nestjs/throttler';
import { APP_GUARD, APP_INTERCEPTOR, APP_FILTER } from '@nestjs/core';

import { DatabaseModule }      from './database/database.module';
import { AuthModule }          from './auth/auth.module';
import { UsersModule }         from './users/users.module';
import { VehiclesModule }      from './vehicles/vehicles.module';
import { TelemetryModule }     from './telemetry/telemetry.module';
import { TripsModule }         from './trips/trips.module';
import { DiagnosticsModule }   from './diagnostics/diagnostics.module';
import { MaintenanceModule }   from './maintenance/maintenance.module';
import { AlertsModule }        from './alerts/alerts.module';
import { NotificationsModule } from './notifications/notifications.module';
import { WebsocketsModule }    from './websockets/websockets.module';
import { MqttModule }          from './mqtt/mqtt.module';
import { HealthModule }        from './health/health.module';
import { MetricsModule }       from './metrics/metrics.module';

import { JwtAuthGuard }        from './auth/guards/jwt-auth.guard';
import { RolesGuard }          from './common/guards/roles.guard';
import { LoggingInterceptor }  from './common/interceptors/logging.interceptor';
import { AllExceptionsFilter } from './common/filters/all-exceptions.filter';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),

    ThrottlerModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (cfg: ConfigService) => [
        {
          ttl:   cfg.get<number>('THROTTLE_TTL',   60) * 1000,
          limit: cfg.get<number>('THROTTLE_LIMIT', 100),
        },
      ],
    }),

    DatabaseModule,
    AuthModule,
    UsersModule,
    VehiclesModule,
    TelemetryModule,
    TripsModule,
    DiagnosticsModule,
    MaintenanceModule,
    AlertsModule,
    NotificationsModule,
    WebsocketsModule,
    MqttModule,
    HealthModule,
    MetricsModule,
  ],
  providers: [
    { provide: APP_GUARD,       useClass: JwtAuthGuard },
    { provide: APP_GUARD,       useClass: RolesGuard },
    { provide: APP_INTERCEPTOR, useClass: LoggingInterceptor },
    { provide: APP_FILTER,      useClass: AllExceptionsFilter },
  ],
})
export class AppModule {}
