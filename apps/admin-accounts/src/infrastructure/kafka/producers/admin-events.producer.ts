import { KafkaProducer } from '@platform/kafka';
import { TOPICS } from '@platform/types';
import { Admin } from '../../../domain/entities/Admin';

export class AdminProducer {
    constructor(private readonly producer: KafkaProducer) { }

    async publishAdminCreated(admin: Admin): Promise<void> {
        await this.producer.send(TOPICS.ADMIN_EVENTS, {
            eventId: crypto.randomUUID(),
            eventType: 'AdminCreated',
            eventVersion: 1,
            occurredAt: new Date().toISOString(),
            producer: 'admin-accounts',
            payload: {
                adminId: admin.id.value,
                email: admin.email,
                role: admin.role
            }
        });
    }
}
