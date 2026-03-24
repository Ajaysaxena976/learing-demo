import { initDb, getDb } from './infrastructure/db/connection';
import { connectPrisma, prisma } from './infrastructure/db/prisma';
import { KafkaManager, OutboxWorker } from '@platform/kafka';
import { NatsManager } from '@magnum/nats';
import { Logger, Visualizer } from '@platform/observability';
import { env } from './config/env';
import { BootstrapManager } from '@platform/bootstrap';
import express from 'express';
import { registerArchitecture } from '@platform/architecture-intelligence';
import { registerHealthRoutes } from '@platform/self-healing';

export async function bootstrap() {
  Logger.silent = true;
  const visualizer = new Visualizer('engine');
  const logger = new Logger('engine');

  try {
    await visualizer.showBanner();

    // 1. Database
    visualizer.startStep('Establishing Database Connections...');
    try {
      await initDb();
      await connectPrisma();
      visualizer.stepSuccess('Databases connected successfully');
    } catch (e: any) {
      visualizer.stepError(`Database initialization failing: ${e.message}`);
      // Continue to let BootstrapManager handle the retry/health logic
    }

    const dbPool = getDb();
    const prismaClient = prisma;

    const kafkaManager = new KafkaManager({
      clientId: 'engine-service',
      brokers: env.kafka.brokers
    });

    const natsManager = new NatsManager({
      servers: env.nats.servers,
      name: 'engine-service'
    });

    const bootstrapManager = new BootstrapManager({
      serviceName: 'engine',
      env: {
        replayMode: env.bootstrap.replayMode,
        skipProjections: env.bootstrap.skipProjections,
        timeoutMs: env.bootstrap.timeoutMs,
        nodeEnv: env.nodeEnv,
        port: env.port
      },
      dependencies: {
        pool: dbPool,
        kafkaManager,
        natsManager,
        logger
      },
      config: {
        requiredTables: [],
        kafkaGroupId: 'engine-group',
        expectedTopics: []
      },
      actions: {
        startConsumers: async (replayMode: any) => {
          logger.info(`[Engine] Starting consumers (Replay: ${replayMode})`);
          await natsManager.subscribe('system.ping', (data) => {
            logger.debug(`[NATS] Received ping`, data);
          });
        },
        startOutbox: async () => {
          try {
            const producer = await kafkaManager.getProducer();
            const worker = new OutboxWorker('engine', prismaClient, producer);
            await worker.start();
          } catch (e) {
            logger.warn('Outbox worker starting in degraded mode');
          }
        },
        startApi: async () => {
          const app = express();
          registerHealthRoutes(app);
          registerArchitecture(app, {
            serviceName: 'engine',
            enabled: process.env.NODE_ENV === 'development'
          });

          app.get('/health', (req, res) => res.json({ status: 'UP' }));
          app.get('/ready', (req, res) => {
            const h = bootstrapManager.getHealth();
            res.status(h.state === 'HEALTHY' ? 200 : 503).json(h);
          });

          const port = env.port;
          app.listen(port, () => { });
        }
      }
    });

    await bootstrapManager.run();
  } catch (error: any) {
    visualizer.stepError(`Critical Startup Error: ${error.message}`);
    Logger.silent = false;
    throw error;
  }
}
