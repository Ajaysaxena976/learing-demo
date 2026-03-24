console.log('=========================================');
console.log('NOTIFICATION SERVICE IS BOOTING [ALIVE]');
console.log('=========================================');

import { bootstrap } from './bootstrap';

process.on('unhandledRejection', (reason, promise) => {
    console.error('❌ UNHANDLED REJECTION at:', promise, 'reason:', reason);
    process.exit(1);
});

process.on('uncaughtException', (error) => {
    console.error('❌ UNCAUGHT EXCEPTION:', error);
    process.exit(1);
});

bootstrap().catch(err => {
    console.error('❌ BOOTSTRAP FAILURE:', err);
    process.exit(1);
});
