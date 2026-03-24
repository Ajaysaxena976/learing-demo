import { initDb, getDb } from './infrastructure/db/connection';
import { connectPrisma, prisma } from './infrastructure/db/prisma';
import { KafkaManager, OutboxWorker } from '@platform/kafka';
import { Logger, Visualizer } from '@platform/observability';
import { env } from './config/env';
import { createApp } from './app';
import { BootstrapManager } from '@platform/bootstrap';
import { registerArchitecture } from '@platform/architecture-intelligence';
import { registerHealthRoutes } from '@platform/self-healing';

export async function bootstrap() {
  Logger.silent = true;
  const visualizer = new Visualizer('master-learning');
  const logger = new Logger('master-learning');

  try {
    await visualizer.showBanner();

    // 1. Database
    visualizer.startStep('Establishing Database Connections...');
    await initDb();
    await connectPrisma();
    visualizer.stepSuccess('Databases connected successfully');

    const dbPool = getDb();
    const prismaClient = prisma;

    const kafkaManager = new KafkaManager({
      clientId: 'master-learning-service',
      brokers: env.kafka.brokers
    });

    const bootstrapManager = new BootstrapManager({
      serviceName: 'master-learning',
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
        logger
      },
      config: {
        requiredTables: [],
        kafkaGroupId: 'master-learning-group',
        expectedTopics: []
      },
      actions: {
        startConsumers: async (replayMode: any) => {
          logger.info(`[Master-Learning] Consumers started (Replay: ${replayMode})`);
        },
        startOutbox: async () => {
          const producer = await kafkaManager.getProducer();
          const outboxWorker = new OutboxWorker('master-learning', prismaClient, producer);
          await outboxWorker.start();
        },
        startApi: async () => {
          const app = createApp();
          registerHealthRoutes(app);
          registerArchitecture(app, {
            serviceName: 'master-learning',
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
