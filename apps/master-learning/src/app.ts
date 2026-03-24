
import express from 'express';
import { routes } from './api/v1/routes';

import { globalErrorHandler, Logger } from '@platform/observability';

export function createApp() {
    const app = express();
    app.use(express.json());
    app.use('/api/v1/master-learning', routes);

    app.use(globalErrorHandler(new Logger('master-learning')));
    return app;
}
