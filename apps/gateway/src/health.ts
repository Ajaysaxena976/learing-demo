import { Router } from 'express';

export const healthRouter = Router();

healthRouter.get('/', (req, res) => {
    res.status(200).json({
        status: 'UP',
        service: 'gateway',
        timestamp: new Date().toISOString()
    });
});
