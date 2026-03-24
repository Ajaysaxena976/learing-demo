import * as dotenv from 'dotenv';
import * as path from 'path';
dotenv.config({ path: path.join(__dirname, '../../.env'), override: true });
console.log(`[Config] Loaded PORT for gateway: ${process.env.PORT} from ${path.join(__dirname, '../../.env')}`);

export const env = {
    db: {
        host: process.env.DB_HOST || 'localhost',
        port: parseInt(process.env.DB_PORT || '5432', 10),
        user: process.env.DB_USER || 'postgres',
        password: process.env.DB_PASSWORD || 'postgres',
        name: process.env.DB_NAME || 'magnum',
    },
    port: parseInt(process.env.PORT || '3000', 10),
    kafka: {
        brokers: (process.env.KAFKA_BROKERS || '18.190.22.131:9092').split(','),
    },
    bootstrap: {
        replayMode: process.env.REPLAY_MODE === 'true',
        skipProjections: process.env.SKIP_PROJECTIONS === 'true',
        timeoutMs: parseInt(process.env.BOOTSTRAP_TIMEOUT_MS || '300000', 10),
    },
    keycloak: {
        baseUrl: process.env.KEYCLOAK_BASE_URL || 'http://localhost:8080',
        realm: process.env.KEYCLOAK_REALM || 'magnum',
        user: {
            clientId: process.env.KEYCLOAK_USER_CLIENT_ID || 'user-app',
            clientSecret: process.env.KEYCLOAK_USER_CLIENT_SECRET || '',
        },
        admin: {
            clientId: process.env.KEYCLOAK_ADMIN_CLIENT_ID || 'admin-app',
            clientSecret: process.env.KEYCLOAK_ADMIN_CLIENT_SECRET || '',
        }
    },
    nodeEnv: process.env.NODE_ENV || 'development',
    useServerUrls: process.env.USE_SERVER_URLS === 'true',
    services: {
        accounts: process.env.ACCOUNTS_SERVICE_URL,
        adminAccounts: process.env.ADMIN_ACCOUNTS_SERVICE_URL,
        notification: process.env.NOTIFICATION_SERVICE_URL,
        courses: process.env.COURSES_SERVICE_URL,
        admin: process.env.ADMIN_SERVICE_URL,
        masterLearning: process.env.MASTER_LEARNING_SERVICE_URL
    }
};
