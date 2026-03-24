import { KafkaProducer } from '@platform/kafka';
import { TOPICS } from '@platform/types';

export class AdminWalletProducer {
    constructor(private readonly producer: KafkaProducer) { }

    async publishPoolDebited(amount: number, remainingBalance: number, reason: string): Promise<void> {
        await this.producer.send(TOPICS.ADMIN_EVENTS, {
            eventId: crypto.randomUUID(),
            eventType: 'AdminPoolDebited',
            eventVersion: 1,
            occurredAt: new Date().toISOString(),
            producer: 'admin-wallet',
            payload: {
                poolId: 'MASTER_POOL',
                amount,
                remainingBalance,
                reason
            }
        });
    }
}
