import { env } from './config/env';

/**
 * Dynamic Service Map
 * 
 * Automatically switches between Localhost and Production Server IP
 * based on the NODE_ENV or USE_SERVER_URLS flag.
 */

const useServer = env.nodeEnv === 'production' || env.useServerUrls;
const serverIp = '18.190.22.131';

export const SERVICE_MAP = {
    // Accounts: api-account-dev.credalio.org on server, 4001 on localhost
    ACCOUNTS: env.services.accounts ||
        (useServer ? `https://api-account-dev.credalio.org` : 'http://localhost:4001'),

    // Admin Accounts: api-admin-account-dev.credalio.org on server, 3005 on localhost
    ADMIN_ACCOUNTS: env.services.adminAccounts ||
        (useServer ? `https://api-admin-account-dev.credalio.org` : 'http://localhost:3005'),

    // Notification: api-notification-dev.credalio.org on server, 3011 on localhost
    NOTIFICATION: env.services.notification ||
        (useServer ? `https://api-notification-dev.credalio.org` : 'http://localhost:3011'),

    // Other services (Defaulting to localhost ports if not specified for server yet)
    COURSES: env.services.courses ||
        (useServer ? `http://${serverIp}:3002` : 'http://localhost:3002'),

    ADMIN: env.services.admin ||
        (useServer ? `https://api-admin-dev.credalio.org` : 'http://localhost:3006'),

    MASTER_LEARNING: env.services.masterLearning ||
        (useServer ? `http://${serverIp}:3007` : 'http://localhost:3007')
};

console.log(`[Gateway] 🌏 Routing to ${useServer ? 'PRODUCTION SERVER' : 'LOCAL'} services`);
if (useServer) {
    console.log(`[Gateway] Target Server IP: ${serverIp}`);
}
