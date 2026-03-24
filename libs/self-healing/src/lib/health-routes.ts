
import { Express, Request, Response } from 'express';
import { BootstrapState } from './bootstrap-state';

export function registerHealthRoutes(app: Express) {
    // K8s Liveness: Is the process running?
    // ALWAYS 200 if we can answer.
    app.get('/health/live', (req: Request, res: Response) => {
        res.status(200).json({ status: 'ALIVE', uptime: process.uptime() });
    });

    // K8s Readiness: Can we accept traffic?
    // 200 if HEALTHY or DEGRADED (Safe Mode).
    // 503 if CRITICAL_FAILURE.
    // We do NOT want to flap readiness for DB downtime if we can serve read-only/error messages nicely.
    // But typically readiness = "I can do work".
    // If DB is down, we can still serve "Safe Mode" responses, so let's stay ready but in a specific state.
    // However, if we want to stop traffic routing, we 503. 
    // The prompt says: "ready -> 200 ONLY if state === HEALTHY".
    app.get('/health/ready', (req: Request, res: Response) => {
        if (BootstrapState.isHealthy()) {
            res.status(200).json({ status: 'READY', state: BootstrapState.getState() });
        } else {
            res.status(503).json({ status: 'NOT_READY', state: BootstrapState.getState() });
        }
    });

    // Developer introspection exposed via architecture routes mostly, but helpful here too
    app.get('/health/state', (req: Request, res: Response) => {
        res.json(BootstrapState.getDetails());
    });
}
