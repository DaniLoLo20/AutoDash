import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { IoAdapter } from '@nestjs/platform-socket.io';
import { AppModule } from './app.module';

// Fix: JSON.stringify cannot serialize BigInt (used as TelemetrySample PK)
(BigInt.prototype as any).toJSON = function () {
  return this.toString();
};

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // WebSocket adapter
  app.useWebSocketAdapter(new IoAdapter(app));

  // Global prefix (excludes health + metrics)
  app.setGlobalPrefix('api/v1', { exclude: ['health', 'metrics'] });

  // Validation pipe
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      transformOptions: { enableImplicitConversion: true },
    }),
  );

  // CORS
  app.enableCors({
    origin: (process.env.CORS_ORIGINS || 'http://localhost:3000').split(','),
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With'],
  });

  // Swagger
  const config = new DocumentBuilder()
    .setTitle('AutoDash API')
    .setDescription('Vehicle Telemetry Platform — REST API')
    .setVersion('1.0')
    .addBearerAuth()
    .addTag('auth')
    .addTag('users')
    .addTag('vehicles')
    .addTag('telemetry')
    .addTag('trips')
    .addTag('diagnostics')
    .addTag('maintenance')
    .addTag('alerts')
    .build();

  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api/v1/docs', app, document, {
    swaggerOptions: { persistAuthorization: true },
  });

  const port = process.env.BACKEND_PORT || 3001;
  await app.listen(port, '0.0.0.0');

  console.log(`\n🚀 AutoDash Backend → http://0.0.0.0:${port}`);
  console.log(`📚 Swagger Docs     → http://localhost:${port}/api/v1/docs`);
  console.log(`🔌 WebSocket        → ws://localhost:${port}\n`);
}

bootstrap();
