import { bootstrap } from './bootstrap';

console.log('Starting service...');
bootstrap().catch(err => {
    console.error(err);
    process.exit(1);
});
