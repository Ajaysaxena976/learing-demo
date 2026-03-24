import { KafkaProducer } from '@platform/kafka';
import { TOPICS } from '@platform/types';

export class RewardProducer {
    constructor(private readonly producer: KafkaProducer) { }

    async publishRewardCalculated(userId: string, amount: number, reason: string): Promise<void> {
        await this.producer.send(TOPICS.REWARD_EVENTS, {
            eventId: crypto.randomUUID(),
            eventType: 'RewardCalculated',
            eventVersion: 1,
            occurredAt: new Date().toISOString(),
            producer: 'magnum-engine',
            payload: {
                userId,
                amount,
                reason
            }
        });
    }
}
