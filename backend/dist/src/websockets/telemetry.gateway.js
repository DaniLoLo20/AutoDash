"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
var TelemetryGateway_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.TelemetryGateway = void 0;
const websockets_1 = require("@nestjs/websockets");
const socket_io_1 = require("socket.io");
const common_1 = require("@nestjs/common");
const jwt_1 = require("@nestjs/jwt");
let TelemetryGateway = TelemetryGateway_1 = class TelemetryGateway {
    constructor(jwt) {
        this.jwt = jwt;
        this.logger = new common_1.Logger(TelemetryGateway_1.name);
        this.clients = new Map();
    }
    afterInit() { this.logger.log('WebSocket Gateway initialized'); }
    async handleConnection(client) {
        try {
            const token = client.handshake.auth?.token
                || client.handshake.headers?.authorization?.split(' ')[1];
            if (!token) {
                client.disconnect();
                return;
            }
            const payload = this.jwt.verify(token);
            this.clients.set(client.id, { userId: payload.sub, vehicleIds: [] });
            client.join(`user:${payload.sub}`);
            this.logger.log(`Connected: ${client.id} (user: ${payload.sub})`);
        }
        catch {
            this.logger.warn(`Unauthorized: ${client.id}`);
            client.disconnect();
        }
    }
    handleDisconnect(client) {
        this.clients.delete(client.id);
        this.logger.log(`Disconnected: ${client.id}`);
    }
    subscribeVehicle(client, data) {
        const c = this.clients.get(client.id);
        if (!c)
            return;
        client.join(`vehicle:${data.vehicleId}`);
        if (!c.vehicleIds.includes(data.vehicleId))
            c.vehicleIds.push(data.vehicleId);
        return { event: 'subscribed', vehicleId: data.vehicleId };
    }
    unsubscribeVehicle(client, data) {
        client.leave(`vehicle:${data.vehicleId}`);
        const c = this.clients.get(client.id);
        if (c)
            c.vehicleIds = c.vehicleIds.filter((id) => id !== data.vehicleId);
    }
    emitTelemetry(vehicleId, data) {
        this.server.to(`vehicle:${vehicleId}`).emit('telemetry:update', {
            vehicleId, timestamp: new Date().toISOString(), data,
        });
    }
    emitAlert(vehicleId, alert) {
        this.server.to(`vehicle:${vehicleId}`).emit('alert:new', alert);
    }
    getConnectedCount() { return this.clients.size; }
};
exports.TelemetryGateway = TelemetryGateway;
__decorate([
    (0, websockets_1.WebSocketServer)(),
    __metadata("design:type", socket_io_1.Server)
], TelemetryGateway.prototype, "server", void 0);
__decorate([
    (0, websockets_1.SubscribeMessage)('subscribe:vehicle'),
    __param(0, (0, websockets_1.ConnectedSocket)()),
    __param(1, (0, websockets_1.MessageBody)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [socket_io_1.Socket, Object]),
    __metadata("design:returntype", void 0)
], TelemetryGateway.prototype, "subscribeVehicle", null);
__decorate([
    (0, websockets_1.SubscribeMessage)('unsubscribe:vehicle'),
    __param(0, (0, websockets_1.ConnectedSocket)()),
    __param(1, (0, websockets_1.MessageBody)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [socket_io_1.Socket, Object]),
    __metadata("design:returntype", void 0)
], TelemetryGateway.prototype, "unsubscribeVehicle", null);
exports.TelemetryGateway = TelemetryGateway = TelemetryGateway_1 = __decorate([
    (0, websockets_1.WebSocketGateway)({
        cors: { origin: '*', credentials: true },
        namespace: '/telemetry',
        transports: ['websocket', 'polling'],
    }),
    __metadata("design:paramtypes", [jwt_1.JwtService])
], TelemetryGateway);
//# sourceMappingURL=telemetry.gateway.js.map