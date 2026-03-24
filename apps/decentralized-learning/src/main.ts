import { bootstrap } from './bootstrap';

bootstrap().catch(error => {
    console.error('[DecentralizedLearning Critical] Bootstrap failed:', error);
    process.exit(1);
});
