import * as dotenv from 'dotenv';
import * as path from 'path';

dotenv.config({ path: path.join(__dirname, '../../.env'), override: true });
console.log(`[Config] KAFKA_BROKERS: ${process.env.KAFKA_BROKERS || '18.190.22.131:9092'}`);

export const env = {
  db: {
    host: process.env.DB_HOST || 'localhost',
    port: parseInt(process.env.DB_PORT || '5432', 10),
    user: process.env.DB_USER || 'postgres',
    password: process.env.DB_PASSWORD || 'postgres',
    name: process.env.DB_NAME || 'magnum',
  },
  port: parseInt(process.env.PORT || '3001', 10),
  kafka: {
    brokers: (process.env.KAFKA_BROKERS || '18.190.22.131:9092').split(','),
  },
  nats: {
    servers: (process.env.NATS_SERVERS || 'nats://localhost:4222').split(','),
  },
  keycloak: {
    baseUrl: process.env.KEYCLOAK_BASE_URL || 'http://localhost:8080',
    realm: process.env.KEYCLOAK_REALM || 'magnum',
    clientId: process.env.KEYCLOAK_CLIENT_ID || 'accounts-service',
    clientSecret: process.env.KEYCLOAK_CLIENT_SECRET,
    adminUsername: process.env.KEYCLOAK_ADMIN_USER || 'admin',
    adminPassword: process.env.KEYCLOAK_ADMIN_PASSWORD || 'admin',
  },
  nodeEnv: process.env.NODE_ENV || 'development',
  useServerUrls: process.env.USE_SERVER_URLS === 'true',
  serverIp: process.env.SERVER_IP || '18.190.22.131',
  services: {
    notification: process.env.NOTIFICATION_SERVICE_URL || (
      process.env.USE_SERVER_URLS === 'true'
        ? `https://api-notification-dev.credalio.org`
        : 'http://localhost:3011'
    )
  },
  frontendUrl: process.env.FRONTEND_URL || (
    process.env.USE_SERVER_URLS === 'true'
      ? 'https://web.dev.credalio.org'
      : 'http://localhost:4200'
  ),
  gatewayUrl: process.env.GATEWAY_URL || (
    process.env.USE_SERVER_URLS === 'true'
      ? `https://api-gateway-dev.credalio.org/api/v1/accounts`
      : 'http://localhost:3000/api/v1/accounts'
  )
};
