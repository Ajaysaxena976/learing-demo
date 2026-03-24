
import { initDb, getDb } from './infrastructure/db/connection';
import express from 'express';
import { connectPrisma, prisma } from './infrastructure/db/prisma';
import { KafkaManager, OutboxWorker } from '@platform/kafka';
import { Logger } from '@platform/observability';
import { env } from './config/env';
import { registerArchitecture } from '@platform/architecture-intelligence';
import { registerHealthRoutes } from '@platform/self-healing';
import { BootstrapManager } from '@platform/bootstrap'; // Standardized bootstrapper
import * as path from 'path';

export async function bootstrap() {
  Logger.silent = true; // Let BootstrapManager handle initial logs

  // Initialize minimal deps before manager
  const logger = new Logger('depin-backend');

  // Custom pre-bootstrap init if any (keeping original logic)
  await initDb();
  await connectPrisma();

  const dbPool = getDb();

  const kafkaManager = new KafkaManager({
    clientId: 'depin-backend-service',
    brokers: env.kafka.brokers
  });

  // Construct the manager with Auto-Migration Config
  const manager = new BootstrapManager({
    serviceName: 'depin-backend',
    env: {
      replayMode: false, // Defaulting as not in env config yet
      skipProjections: false,
      timeoutMs: 30000,
      nodeEnv: env.nodeEnv,
      port: env.port
    },
    dependencies: {
      pool: dbPool,
      kafkaManager,
      logger,
      // natsManager: optional
    },
    config: {
      kafkaGroupId: 'depin-backend-consumer',
      expectedTopics: [],
      // THIS ENABLES AUTO-MIGRATION:
      schemaPath: path.join(process.cwd(), 'apps/depin-backend/src/infrastructure/db/prisma/schema.prisma')
    },
    actions: {
      startConsumers: async (replayMode) => {
        // Consumer logic would go here
        logger.info('Consumers started (placeholder)');
      },
      startOutbox: async () => {
        try {
          const producer = await kafkaManager.getProducer();
          const worker = new OutboxWorker('depin-backend', prisma, producer);
          await worker.start();
        } catch (e) {
          logger.warn('Outbox worker starting in degraded mode');
        }
      },
      startApi: async () => {
        const app = express();
        registerHealthRoutes(app);

        registerArchitecture(app, {
          serviceName: 'depin-backend',
          enabled: process.env.NODE_ENV === 'development'
        });

        app.get('/health', (req, res) => {
          const h = manager.getHealth();
          res.status(h.state === 'HEALTHY' ? 200 : 503).json(h);
        });

        const port = env.port;
        logger.info(`Starting API server on port ${port}...`);
        app.listen(port, () => {
          // Callback handled by manager.setLive internal logic mostly, 
          // but we ensure server is up here.
        });
      }
    }
  });

  await manager.run();
}
