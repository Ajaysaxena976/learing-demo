import { FabricMockWriter } from './blockchain/writers/fabric.writer';
import { AuditParamsConsumer } from './infrastructure/kafka/consumers/audit.consumer';

async function bootstrap() {
    console.log('[PrivateDec] Starting Private Decentralized Ledger Service...');

    const ledger = new FabricMockWriter();
    const consumer = new AuditParamsConsumer(ledger);

    // Mock Kafka Subscription
    // In reality: Authenticated consumer listening to critical business events
    // consume(TOPICS.ACCOUNTS_EVENTS, consumer.handleSensitiveEvent)

    console.log('[PrivateDec] Private Ledger Audit Service Active.');

    setInterval(() => { }, 10000);
}

bootstrap().catch(console.error);