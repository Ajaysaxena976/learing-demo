import { EvmWriter } from './blockchain/writers/evm.writer';
import { PublicProofConsumer } from './infrastructure/kafka/consumers/proof.consumer';

async function bootstrap() {
    console.log('[PublicDec] Starting Public Decentralized Ledger Service...');

    // Config would come from env
    const writer = new EvmWriter('http://localhost:8545', '0x00');
    const consumer = new PublicProofConsumer(writer);

    // Mock Kafka Subscription
    // kafka.subscribe(TOPICS.LEARNING_EVENTS, consumer.handleCoursePublished);

    console.log('[PublicDec] Watching for events to anchor...');

    setInterval(() => { }, 10000); // Keep alive
}

bootstrap().catch(console.error);