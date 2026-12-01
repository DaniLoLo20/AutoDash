import { TelemetryService, TimeRange } from './telemetry.service';
export declare class TelemetryController {
    private telemetry;
    constructor(telemetry: TelemetryService);
    getLatest(vehicleId: string): Promise<{
        id: string;
        vehicleId: string;
        timestamp: Date;
        source: string;
        speed: number | null;
        rpm: number | null;
        engineTemp: number | null;
        intakeTemp: number | null;
        engineLoad: number | null;
        throttlePos: number | null;
        mafFlow: number | null;
        manifoldPress: number | null;
        timingAdvance: number | null;
        fuelLevel: number | null;
        fuelInstant: number | null;
        fuelAverage: number | null;
        shortFuelTrim: number | null;
        longFuelTrim: number | null;
        batteryVoltage: number | null;
        checkEngine: boolean;
        dtcCount: number;
        latitude: number | null;
        longitude: number | null;
        altitude: number | null;
        gpsSpeed: number | null;
        gpsBearing: number | null;
        runtimeSeconds: number | null;
    }>;
    getHistory(vehicleId: string, range?: TimeRange): Promise<{
        timestamp: Date;
        speed: number;
        rpm: number;
        engineTemp: number;
        engineLoad: number;
        throttlePos: number;
        fuelInstant: number;
        batteryVoltage: number;
    }[]>;
    getStats(vehicleId: string, range?: TimeRange): Promise<{
        sampleCount: number;
        speed: {
            avg: number;
            max: number;
            min: number;
        };
        rpm: {
            avg: number;
            max: number;
            min: number;
        };
        engineTemp: {
            avg: number;
            max: number;
            min: number;
        };
        fuelInstant: {
            avg: number;
            max: number;
        };
    }>;
}
