import * as dotenv from 'dotenv';
import * as path from 'path';

dotenv.config({ path: path.join(__dirname, '../../.env'), override: true });

export const env = {
  port: parseInt(process.env.PORT || '3006', 10),
  db: {
    host: process.env.DB_HOST || 'localhost',
    port: parseInt(process.env.DB_PORT || '5432', 10),
    user: process.env.DB_USER || 'postgres',
    password: process.env.DB_PASSWORD || 'postgres',
    name: process.env.DB_NAME || 'magnum',
  },
  kafka: {
    brokers: (process.env.KAFKA_BROKERS || '18.190.22.131:9092').split(','),
  },
  nodeEnv: process.env.NODE_ENV || 'development',
};
