"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const core_1 = require("@nestjs/core");
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const platform_socket_io_1 = require("@nestjs/platform-socket.io");
const app_module_1 = require("./app.module");
BigInt.prototype.toJSON = function () {
    return this.toString();
};
async function bootstrap() {
    const app = await core_1.NestFactory.create(app_module_1.AppModule);
    app.useWebSocketAdapter(new platform_socket_io_1.IoAdapter(app));
    app.setGlobalPrefix('api/v1', { exclude: ['health', 'metrics'] });
    app.useGlobalPipes(new common_1.ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
        transformOptions: { enableImplicitConversion: true },
    }));
    app.enableCors({
        origin: (process.env.CORS_ORIGINS || 'http://localhost:3000').split(','),
        credentials: true,
        methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
        allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With'],
    });
    const config = new swagger_1.DocumentBuilder()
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
    const document = swagger_1.SwaggerModule.createDocument(app, config);
    swagger_1.SwaggerModule.setup('api/v1/docs', app, document, {
        swaggerOptions: { persistAuthorization: true },
    });
    const port = process.env.BACKEND_PORT || 3001;
    await app.listen(port, '0.0.0.0');
    console.log(`\n🚀 AutoDash Backend → http://0.0.0.0:${port}`);
    console.log(`📚 Swagger Docs     → http://localhost:${port}/api/v1/docs`);
    console.log(`🔌 WebSocket        → ws://localhost:${port}\n`);
}
bootstrap();
//# sourceMappingURL=main.js.map