import { Response } from 'express';
import { Counter, Histogram } from 'prom-client';
export declare const telemetryCounter: Counter<"vehicle_id">;
export declare const httpDuration: Histogram<"method" | "route">;
export declare class MetricsController {
    metrics(res: Response): Promise<void>;
}
