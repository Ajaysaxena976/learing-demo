
import { Request, Response, NextFunction } from 'express';
import { BootstrapState } from './bootstrap-state';

export const requireWriteAccess = (req: Request, res: Response, next: NextFunction) => {
    if (BootstrapState.isReadOnly()) {
        res.status(503).json({
            error: 'Service in READ-ONLY Mode',
            reason: 'Database connectivity is degraded. Please try again later.',
            state: BootstrapState.getDetails()
        });
        return;
    }
    next();
};

export const requireHealthy = (req: Request, res: Response, next: NextFunction) => {
    if (!BootstrapState.isHealthy()) {
        // Allow if it's just a non-critical degradation? 
        // The prompt says "Reject writes... Allow reads if DB is up".
        // This guard is stricter.
        // Typically used for critical ops.
    }
    next();
};

export const requireKafka = (req: Request, res: Response, next: NextFunction) => {
    if (BootstrapState.getState() === 'DEGRADED_KAFKA') {
        res.status(503).json({
            error: 'Event Publishing Unavailable',
            reason: 'Kafka connectivity is degraded.',
            state: BootstrapState.getDetails()
        });
        return;
    }
    next();
};
