import { initDb, getDb } from './infrastructure/db/connection';
import { connectPrisma, prisma } from './infrastructure/db/prisma';
import { KafkaManager, OutboxWorker } from '@platform/kafka';
import { Logger, HealthCheck, Visualizer } from '@platform/observability';
import { env } from './config/env';
import { createApp } from './app';
import { registerArchitecture } from '@platform/architecture-intelligence';
import { registerHealthRoutes } from '@platform/self-healing';
// import { elasticClient } from './infrastructure/search/elastic.client';
// import { initElasticsearch } from './infrastructure/search/elasticsearch.init';


export async function bootstrap() {
  Logger.silent = true;
  const visualizer = new Visualizer('admin');
  const logger = new Logger('admin');

  try {
    await visualizer.showBanner();

    // 1. Database
    visualizer.startStep('Establishing Database Connections...');
    await initDb();
    await connectPrisma();
    visualizer.stepSuccess('Databases connected successfully');


// //Elasticsearch
// visualizer.startStep('Initializing Elasticsearch...');
// await initElasticsearch();
// visualizer.stepSuccess('Elasticsearch ready');


    // 2. Kafka
    visualizer.startStep('Connecting to Kafka Clusters...');
    const kafkaManager = new KafkaManager({
      clientId: 'admin-service',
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
        'admin',
        prisma,
        producer
      );
      await outboxWorker.start();
      visualizer.stepSuccess('Outbox reliability worker active');
    }

    // 4. Health & HTTP Setup
    visualizer.startStep('Finalizing Service Interfaces...');
    const app = createApp();
    registerHealthRoutes(app);

    // Auto-registered Architecture Intelligence
    registerArchitecture(app, {
      serviceName: 'admin',
      enabled: process.env.NODE_ENV === 'development'
    });

    const health = new HealthCheck(prisma, kafkaManager.getKafkaInstance());
    app.get('/health', async (req, res) => {
      const status = await health.getStatus();
      res.status(status.status === 'UP' ? 200 : 503).json(status);
    });

    visualizer.stepSuccess('Core systems and API routes online');

//creating indexing for elastic search


// await elasticClient.ping();
// console.log('Elasticsearch connected');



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
