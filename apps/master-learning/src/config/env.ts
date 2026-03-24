import * as dotenv from 'dotenv';
import * as path from 'path';

dotenv.config({ path: path.join(__dirname, '../../.env'), override: true });
console.log(`[Config] Loaded PORT for master-learning: ${process.env.PORT} from ${path.join(__dirname, '../../.env')}`);

export const env = {
  port: parseInt(process.env.PORT || '3010', 10),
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
  bootstrap: {
    replayMode: process.env.REPLAY_MODE === 'true',
    skipProjections: process.env.SKIP_PROJECTIONS === 'true',
    timeoutMs: parseInt(process.env.BOOTSTRAP_TIMEOUT_MS || '300000', 10),
  },
  nodeEnv: process.env.NODE_ENV || 'development',
};
