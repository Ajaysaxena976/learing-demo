import { initDb, getDb } from './infrastructure/db/connection';
import express from 'express';
import { connectPrisma, prisma } from './infrastructure/db/prisma';
import { KafkaManager, OutboxWorker } from '@platform/kafka';
import { NatsManager } from '@magnum/nats';
import { Logger, HealthCheck, Visualizer } from '@platform/observability';
import { env } from './config/env';

import { createApp } from './app';
import { registerArchitecture } from '@platform/architecture-intelligence';
import { registerHealthRoutes } from '@platform/self-healing';
import { UserEventsConsumer } from './infrastructure/kafka/consumers/user-events.consumer';
import { ValidatorNominationRepository } from './infrastructure/db/repositories/ValidatorNominationRepository';





export async function bootstrap() {
  Logger.silent = true;
  const visualizer = new Visualizer('admin-accounts');
  const logger = new Logger('admin-accounts');

  try {
    await visualizer.showBanner();

    // 1. Database
    visualizer.startStep('Establishing Database Connections...');
    await initDb();
    await connectPrisma();
    visualizer.stepSuccess('Databases connected successfully');

    // 2. Kafka
    visualizer.startStep('Connecting to Kafka Clusters...');
    const kafkaManager = new KafkaManager({
      clientId: 'admin-accounts-service',
      brokers: env.kafka.brokers
    });

    let producer: any;
    try {
      producer = await kafkaManager.getProducer();
      visualizer.stepSuccess('Kafka connection synchronized');
    } catch (e) {
      visualizer.stepError('Kafka connection failed (Degraded Mode)');
    }

    // 2.5 NATS
    visualizer.startStep('Syncing with NATS Messaging...');
    const natsManager = new NatsManager({
      servers: env.nats.servers,
      name: 'admin-accounts-service'
    });

    try {
      await Promise.race([
        natsManager.getConnection(),
        new Promise((_, reject) => setTimeout(() => reject(new Error('NATS Timeout')), 3000))
      ]);
      visualizer.stepSuccess('NATS synchronization complete');
    } catch (err: any) {
      visualizer.stepError(`NATS Degraded: ${err.message}`);
    }

    // 3. Outbox Worker
    if (producer) {
      visualizer.startStep('Starting Reliability Outbox Worker...');
      const outboxWorker = new OutboxWorker(
        'admin-accounts',
        prisma,
        producer
      );
      await outboxWorker.start();
      visualizer.stepSuccess('Outbox reliability worker active');

      // 3.5 Start Event Consumers
      const nominationRepo = new ValidatorNominationRepository();
      const userEventsConsumer = new UserEventsConsumer(kafkaManager, nominationRepo);
      await userEventsConsumer.start();
      visualizer.stepSuccess('Event consumers active');
    }

    // 4. Health & HTTP Setup
    visualizer.startStep('Finalizing Service Interfaces...');
    const app = createApp();
    registerHealthRoutes(app);

    // Auto-registered Architecture Intelligence
    registerArchitecture(app, {
      serviceName: 'admin-accounts',
      enabled: process.env.NODE_ENV === 'development'
    });

    const health = new HealthCheck(prisma, kafkaManager.getKafkaInstance());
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
