import express from 'express';
import { initDb, getDb } from './infrastructure/db/connection';
import { KafkaManager, OutboxWorker } from '@platform/kafka';
import { Logger, HealthCheck, Visualizer } from '@platform/observability';
import { env } from './config/env';

export async function bootstrap() {
  Logger.silent = true;
  const visualizer = new Visualizer('dr-projection');
  const logger = new Logger('dr-projection');

  try {
    await visualizer.showBanner();

    // 1. Database
    visualizer.startStep('Establishing Database Connections...');
    await initDb();
    visualizer.stepSuccess('Databases connected successfully');

    // 2. Kafka
    visualizer.startStep('Connecting to Kafka Clusters...');
    const kafkaManager = new KafkaManager({
      clientId: 'dr-projection-service',
      brokers: env.kafka.brokers
    });

    let producer: any;
    try {
      producer = await kafkaManager.getProducer();
      visualizer.stepSuccess('Kafka connection synchronized');
    } catch (e) {
      visualizer.stepError('Kafka connection failed (Degraded Mode)');
    }

    // 3. Outbox Worker
    if (producer) {
      visualizer.startStep('Starting Reliability Outbox Worker...');
      const outboxWorker = new OutboxWorker(
        'dr-projection-service',
        getDb() as any,
        producer
      );
      await outboxWorker.start();
      visualizer.stepSuccess('Outbox reliability worker active');
    }

    // 4. Health & HTTP
    visualizer.startStep('Finalizing Service Interfaces...');
    const app = express();
    const health = new HealthCheck(getDb(), kafkaManager.getKafkaInstance());

    app.get('/health', async (req, res) => {
      const status = await health.getStatus();
      res.status(status.status === 'UP' ? 200 : 503).json(status);
    });

    visualizer.stepSuccess('Core systems and API routes online');

    const port = env.port;
    app.listen(port, () => {
      visualizer.setLive(port);
      Logger.silent = false;
      logger.info(`🚀 Service listening on port ${port}`);
    });
  } catch (error: any) {
    visualizer.stepError(`Critical Startup Error: ${error.message}`);
    Logger.silent = false;
    throw error;
  }
}
