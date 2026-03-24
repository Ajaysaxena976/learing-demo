import * as dotenv from 'dotenv';
import * as path from 'path';

dotenv.config({ path: path.join(__dirname, '../../.env'), override: true });
console.log(`[Config] KAFKA_BROKERS: ${process.env.KAFKA_BROKERS || '18.190.22.131:9092'}`);
console.log(`[Config] Loaded PORT for notification: ${process.env.PORT} from ${path.join(__dirname, '../../.env')}`);

export const env = {
  port: parseInt(process.env.PORT || '3011', 10),
  db: {
    host: process.env.DB_HOST || '127.0.0.1',
    port: parseInt(process.env.DB_PORT || '5432', 10),
    user: process.env.DB_USER || 'admin',
    password: process.env.DB_PASSWORD || 'password',
    name: process.env.DB_NAME || 'magnum',
  },
  kafka: {
    brokers: (process.env.KAFKA_BROKERS || '18.190.22.131:9092').split(','),
  },
  mailgun: {
    apiKey: process.env.MAILGUN_API_KEY,
    domain: process.env.MAILGUN_DOMAIN,
    sender: process.env.MAILGUN_SENDER,
  },
  nodeEnv: process.env.NODE_ENV || 'development',
  useServerUrls: process.env.USE_SERVER_URLS === 'true',
  serverIp: process.env.SERVER_IP || '18.190.22.131',
  gatewayUrl: process.env.GATEWAY_URL || (
    process.env.USE_SERVER_URLS === 'true'
      ? `https://api-gateway-dev.credalio.org/api/v1/accounts`
      : 'http://localhost:3000/api/v1/accounts'
  ),
  frontendUrl: process.env.FRONTEND_URL || (
    process.env.USE_SERVER_URLS === 'true'
      ? 'https://web.dev.credalio.org'
      : 'http://localhost:4200'
  )
};
