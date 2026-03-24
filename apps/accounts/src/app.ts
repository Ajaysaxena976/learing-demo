
import express from 'express';
import { routes } from './api/v1/routes/index';

import { globalErrorHandler, Logger } from '@platform/observability';

import cors from 'cors';

export function createApp() {
    const app = express();
    app.use(cors());
    app.options('*', cors());
    app.use(express.json());
    app.use('/api/v1/accounts', routes);

    app.use(globalErrorHandler(new Logger('accounts')));
    return app;
}
