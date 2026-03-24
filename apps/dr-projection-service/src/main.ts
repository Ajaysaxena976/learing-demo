import { bootstrap } from './bootstrap';

bootstrap().catch(error => {
    console.error('[DR Critical] Bootstrap failed:', error);
    process.exit(1);
});
