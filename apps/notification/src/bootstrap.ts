import { initDb, getDb } from './infrastructure/db/connection';
import express from 'express';
import { connectPrisma, prisma } from './infrastructure/db/prisma';
import { KafkaManager, OutboxWorker } from '@platform/kafka';
import { Logger, HealthCheck, Visualizer } from '@platform/observability';
import { env } from './config/env';
import { registerArchitecture } from '@platform/architecture-intelligence';
import { registerHealthRoutes } from '@platform/self-healing';
import { EmailChannel } from './infrastructure/channels/email/email.channel';
import { UserEventsConsumer } from './infrastructure/kafka/consumers/user-events.consumer';

export async function bootstrap() {
  Logger.silent = false;
  const visualizer = new Visualizer('notification');
  const logger = new Logger('notification');

  console.log('=========================================');
  console.log('NOTIFICATION BOOTSTRAP: [STARTING]');
  console.log(`KAFKA_BROKERS: ${env.kafka.brokers}`);
  console.log('=========================================');

  try {
    await visualizer.showBanner();

    // 1. Database
    visualizer.startStep('Establishing Database Connections...');
    try {
      await initDb();
      await connectPrisma();
      visualizer.stepSuccess('Databases connected');
    } catch (e) {
      visualizer.stepError('Database fallback');
    }

    // 2. Kafka
    visualizer.startStep('Connecting to Kafka Clusters...');
    const kafkaManager = new KafkaManager({
      clientId: 'notification-service-trace',
      brokers: env.kafka.brokers
    });

    let producer: any;
    try {
      producer = await kafkaManager.getProducer();
      visualizer.stepSuccess('Kafka connected');
    } catch (e) {
      visualizer.stepError('Kafka fatal');
    }

    // 3. Consumers
    visualizer.startStep('Starting Event Consumers...');
    const emailChannel = new EmailChannel();
    const userEventsConsumer = new UserEventsConsumer(emailChannel);

    if (producer) {
      try {
        // Change group ID to force fresh consumption of any missed events
        const consumer = await kafkaManager.createConsumer('notification-group-v5-trace');
        console.log(`[Notification-Kafka] CONSUMER_CONNECTED | Group: notification-group-v5-trace`);

        await consumer.subscribe({ topics: ['user-events', 'validator-events'], fromBeginning: false });

        consumer.run({
          eachMessage: async ({ topic, partition, message }) => {
            const raw = message.value?.toString() || '{}';
            console.log(`[Notification-Kafka] 📩 MESSAGE_RECEIVED | Topic: ${topic} | Raw: ${raw}`);

            try {
              const event = JSON.parse(raw);
              console.log(`[Notification-Kafka] 🔍 PROCESSING_EVENT: ${event.eventType} | Producer: ${event.producer}`);

              if (event.eventType === 'VerificationRequested' || event.eventType === 'ValidatorVerificationRequested') {
                console.log(`[Notification-Kafka] 🎯 ROUTING_TO_VERIFICATION_HANDLER`);
                await userEventsConsumer.handleVerificationRequested(event);
              } else if (event.eventType === 'UserRegistered') {
                await userEventsConsumer.handleUserRegistered(event);
              } else if (event.eventType === 'ValidatorNominationReviewed') {
                await userEventsConsumer.handleValidatorNominationReviewed(event);
              } else if (event.eventType === 'ValidatorApproved') {
                await userEventsConsumer.handleValidatorApproved(event);
              } else {
                console.log(`[Notification-Kafka] ❓ IGNORED_EVENT_TYPE: ${event.eventType}`);
              }
            } catch (err: any) {
              console.error(`[Notification-Kafka] ❌ PARSE_ERROR: ${err.message}`);
            }
          }
        });

        visualizer.stepSuccess('Consumers listening');
      } catch (e) {
        visualizer.stepError(`Consumer failed: ${e}`);
      }
    }

    // 4. HTTP Server
    const app = express();
    app.use(express.json());

    const { EmailController } = await import('./api/email.controller');
    const emailController = new EmailController(emailChannel);
    app.post('/emails/verification', emailController.sendVerificationEmail);

    registerHealthRoutes(app);
    const port = env.port;
    app.listen(port, () => {
      console.log(`🚀 Notification Service trace mode active on port ${port}`);
    });

  } catch (error: any) {
    console.error(`[FATAL] Bootstrap failed: ${error.message}`);
    throw error;
  }
}
