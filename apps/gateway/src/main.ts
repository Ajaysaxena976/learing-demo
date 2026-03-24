import { bootstrap } from './bootstrap';

bootstrap().catch(err => {
    console.error('Failed to start gateway:', err);
    process.exit(1);
});
