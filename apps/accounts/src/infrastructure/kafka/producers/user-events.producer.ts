import { KafkaProducer } from '@platform/kafka'; // Using the shared lib wrapper
import { UserRegistered, TOPICS } from '@platform/types';
import { User } from '../../../domain/entities/User';

export class UserProducer {
    constructor(private readonly producer: KafkaProducer) { }

    async publishUserRegistered(user: User): Promise<void> {
        const event: UserRegistered = {
            userId: user.id.value,
            email: user.email,
            name: user.name
        };

        await this.producer.send(TOPICS.USER_EVENTS, {
            eventId: crypto.randomUUID(),
            eventType: 'UserRegistered',
            eventVersion: 1,
            occurredAt: new Date().toISOString(),
            producer: 'accounts-service',
            payload: event
        });
    }
}
