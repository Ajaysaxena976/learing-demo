import express from 'express';
import cors from 'cors';
import courseRoutesV1 from './api/v1/routes/course.routes';

export function createApp() {
    const app = express();

    app.use(cors());
    app.use(express.json());

    // API V1 Routes
    app.use('/api/v1/courses', courseRoutesV1);

    // Root/Health helper
    app.get('/', (req, res) => {
        res.json({ service: 'courses-service', status: 'UP', version: 'v1' });
    });

    return app;
}
