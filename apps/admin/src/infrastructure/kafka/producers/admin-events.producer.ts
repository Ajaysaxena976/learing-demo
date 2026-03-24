import { KafkaProducer } from '@platform/kafka';
import { TOPICS } from '@platform/types';

export class AdminProducer {
    constructor(private readonly producer: KafkaProducer) { }

    async publishPolicyUpdated(key: string, value: string, byAdminId: string): Promise<void> {
        await this.producer.send(TOPICS.SYSTEM_EVENTS, {
            eventId: crypto.randomUUID(),
            eventType: 'SystemPolicyUpdated', // Using SYSTEM_EVENTS topic for config changes
            eventVersion: 1,
            occurredAt: new Date().toISOString(),
            producer: 'admin-service',
            payload: {
                key,
                value,
                updatedBy: byAdminId
            }
        });
    }
}
