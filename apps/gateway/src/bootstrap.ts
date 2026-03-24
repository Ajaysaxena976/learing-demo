import { initDb, getDb } from './infrastructure/db/connection';
import { KafkaManager } from '@platform/kafka';
import { Logger, Visualizer } from '@platform/observability';
import { env } from './config/env';
import { BootstrapManager } from '@platform/bootstrap';
import { createApp } from './app';
import { registerArchitecture } from '@platform/architecture-intelligence';
import { registerHealthRoutes } from '@platform/self-healing';

export async function bootstrap() {
  Logger.silent = true;
  const visualizer = new Visualizer('gateway');
  const logger = new Logger('gateway');

  try {
    await visualizer.showBanner();

    // 1. Database
    visualizer.startStep('Establishing Database Connections...');
    await initDb();
    visualizer.stepSuccess('Databases connected successfully');

    const pool = getDb();

    const kafkaManager = new KafkaManager({
      clientId: 'gateway-service',
      brokers: env.kafka.brokers
    });

    const bootstrapManager = new BootstrapManager({
      serviceName: 'gateway',
      env: {
        replayMode: env.bootstrap.replayMode,
        skipProjections: env.bootstrap.skipProjections,
        timeoutMs: env.bootstrap.timeoutMs,
        nodeEnv: env.nodeEnv,
        port: env.port
      },
      dependencies: {
        pool,
        kafkaManager,
        logger
      },
      config: {
        requiredTables: [],
        kafkaGroupId: 'gateway-group',
        expectedTopics: []
      },
      actions: {
        startConsumers: async (replayMode: any) => {
          logger.info(`[Gateway] Consumers started (Replay: ${replayMode})`);
        },
        startOutbox: async () => {
          logger.info('[Gateway] No outbox worker configured.');
        },
        startApi: async () => {
          const app = createApp();
          registerHealthRoutes(app);
          registerArchitecture(app, {
            serviceName: 'gateway',
            enabled: process.env.NODE_ENV === 'development'
          });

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
