"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const client_1 = require("@prisma/client");
const bcrypt = require("bcryptjs");
const prisma = new client_1.PrismaClient();
async function main() {
    console.log('🌱 Seeding AutoDash database...');
    const modelDefs = [
        { name: 'Sedan', slug: 'sedan', glbPath: '/models/sedan.glb', thumbnailPath: '/models/thumbnails/sedan.png' },
        { name: 'SUV', slug: 'suv', glbPath: '/models/suv.glb', thumbnailPath: '/models/thumbnails/suv.png' },
        { name: 'Hatchback', slug: 'hatchback', glbPath: '/models/hatchback.glb', thumbnailPath: '/models/thumbnails/hatchback.png' },
        { name: 'Pickup Truck', slug: 'pickup', glbPath: '/models/pickup.glb', thumbnailPath: '/models/thumbnails/pickup.png' },
        { name: 'Sports Car', slug: 'sports', glbPath: '/models/sports.glb', thumbnailPath: '/models/thumbnails/sports.png' },
    ];
    const models3D = await Promise.all(modelDefs.map((m) => prisma.vehicleModel3D.upsert({
        where: { slug: m.slug },
        update: {},
        create: {
            ...m,
            hotspots: JSON.stringify([
                { id: 'engine', name: 'Engine Bay', position: { x: 0.3, y: 0.4, z: 1.2 } },
                { id: 'battery', name: 'Battery', position: { x: -0.3, y: 0.1, z: 1.0 } },
                { id: 'exhaust', name: 'Exhaust', position: { x: 0, y: -0.2, z: -1.5 } },
                { id: 'obd_port', name: 'OBD Port', position: { x: -0.4, y: 0.3, z: 0.5 } },
            ]),
        },
    })));
    console.log(`✅ Created ${models3D.length} 3D vehicle models`);
    const superAdmin = await prisma.user.upsert({
        where: { email: 'admin@autodash.local' },
        update: {},
        create: {
            email: 'admin@autodash.local',
            password: await bcrypt.hash('AutoDash2024!', 12),
            firstName: 'Admin',
            lastName: 'AutoDash',
            role: client_1.Role.SUPER_ADMIN,
            isActive: true,
            isEmailVerified: true,
        },
    });
    console.log(`✅ Super admin: ${superAdmin.email}`);
    const demoUser = await prisma.user.upsert({
        where: { email: 'demo@autodash.local' },
        update: {},
        create: {
            email: 'demo@autodash.local',
            password: await bcrypt.hash('Demo2024!', 12),
            firstName: 'Demo',
            lastName: 'Driver',
            role: client_1.Role.USER,
            isActive: true,
            isEmailVerified: true,
        },
    });
    console.log(`✅ Demo user: ${demoUser.email}`);
    const sedanModel = models3D.find((m) => m.slug === 'sedan');
    const demoVehicle = await prisma.vehicle.upsert({
        where: { vin: 'WBAWL73589P473444' },
        update: {},
        create: {
            userId: demoUser.id,
            alias: 'My BMW 320i',
            make: 'BMW',
            model: '320i',
            year: 2019,
            vin: 'WBAWL73589P473444',
            licensePlate: 'ABC-1234',
            color: '#1a1a2e',
            engineSize: 2.0,
            engineCode: 'B48B20',
            fuelType: client_1.FuelType.GASOLINE,
            transmission: 'Automatic',
            drivetrain: 'RWD',
            model3dType: 'sedan',
            model3dId: sedanModel.id,
            connectionType: client_1.ConnectionType.OBD2_BLUETOOTH,
            odometerKm: 42350,
        },
    });
    await prisma.vehicleConfiguration.upsert({
        where: { vehicleId: demoVehicle.id },
        update: {},
        create: {
            vehicleId: demoVehicle.id,
            maxRpm: 7000,
            maxEngineTemp: 115,
            minBatteryVoltage: 11.8,
            maxSpeed: 250,
            fuelTankLiters: 59,
        },
    });
    console.log(`✅ Demo vehicle: ${demoVehicle.alias}`);
    await prisma.diagnosticCode.create({
        data: {
            vehicleId: demoVehicle.id,
            code: 'P0300',
            description: 'Random/Multiple Cylinder Misfire Detected',
            status: 'HISTORY',
            severity: 'WARNING',
            clearedAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
        },
    });
    console.log('✅ Sample diagnostic code created');
    console.log('\n🚀 Seed complete!\n');
    console.log('  Super Admin → admin@autodash.local / AutoDash2024!');
    console.log('  Demo User   → demo@autodash.local  / Demo2024!\n');
}
main()
    .catch((e) => { console.error('❌ Seed failed:', e); process.exit(1); })
    .finally(async () => { await prisma.$disconnect(); });
//# sourceMappingURL=seed.js.map