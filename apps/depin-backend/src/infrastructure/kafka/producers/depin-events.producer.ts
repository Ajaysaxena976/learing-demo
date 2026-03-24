import { KafkaProducer } from '@platform/kafka';
import { TOPICS } from '@platform/types';

export class DepinProducer {
    constructor(private readonly producer: KafkaProducer) { }

    async publishDidCreated(userId: string, did: string): Promise<void> {
        await this.producer.send(TOPICS.DEPIN_EVENTS, {
            eventId: crypto.randomUUID(),
            eventType: 'DidCreated',
            eventVersion: 1,
            occurredAt: new Date().toISOString(),
            producer: 'depin-backend',
            payload: {
                userId,
                did
            }
        });
    }
}
