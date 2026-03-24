import { KafkaManager } from '@platform/kafka';
import { ValidatorNominationRepository } from '../../db/repositories/ValidatorNominationRepository';
import { Logger } from '@platform/observability';

export class UserEventsConsumer {
    private readonly logger = new Logger('AdminAccounts:UserEventsConsumer');

    constructor(
        private readonly kafkaManager: KafkaManager,
        private readonly nominationRepo: ValidatorNominationRepository
    ) { }

    async start() {
        const consumer = await this.kafkaManager.createConsumer('admin-review-group-v1');

        await consumer.subscribe({ topics: ['user-events', 'validator-events'], fromBeginning: true });

        await consumer.run({
            eachMessage: async ({ message }: { message: any }) => {
                try {
                    const rawValue = message.value?.toString() || '{}';
                    const payload = JSON.parse(rawValue);
                    const eventType = payload.eventType || payload.type;

                    this.logger.info(`Received event: ${eventType}`);

                    if (eventType === 'ValidatorNominationSubmitted') {
                        const data = payload.payload;
                        this.logger.info(`Processing ValidatorNominationSubmitted for ${data.email}`);

                        await this.nominationRepo.upsert({
                            id: data.nominationId,
                            email: data.email,
                            firstName: data.firstName,
                            lastName: data.lastName,
                            mobileNumber: data.mobileNumber || null,
                            country: data.country || null,
                            nominationDetails: data.nominationDetails || {},
                            status: 'SUBMITTED'
                        });
                        this.logger.info(`Synced nomination for ${data.email}`);
                    }
                } catch (err: any) {
                    this.logger.error(`Failed to process Kafka message: ${err.message}`);
                }
            }
        });

        this.logger.info('UserEventsConsumer started and listening on user-events topic');
    }
}
