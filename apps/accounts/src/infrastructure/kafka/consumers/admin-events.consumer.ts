import { KafkaManager } from '@platform/kafka';
import { OnboardValidatorHandler } from '../../../application/handlers/OnboardValidatorHandler';
import { ValidatorNominationRepository } from '../../db/repositories/ValidatorNominationRepository';
import { Logger } from '@platform/observability';

export class AdminEventsConsumer {
    private readonly logger = new Logger('accounts-admin-consumer');

    constructor(
        private readonly kafkaManager: KafkaManager,
        private readonly onboardHandler: OnboardValidatorHandler,
        private readonly validatorRepo: ValidatorNominationRepository
    ) { }

    async start() {
        const consumer = await this.kafkaManager.createConsumer('accounts-admin-sync-v1');

        // Listen to validator-events (where admin publishes results)
        await consumer.subscribe({ topic: 'validator-events', fromBeginning: false });

        await consumer.run({
            eachMessage: async ({ message }) => {
                try {
                    const rawValue = message.value?.toString() || '{}';
                    const payload = JSON.parse(rawValue);
                    const eventType = payload.eventType;

                    if (eventType === 'ValidatorNominationReviewed') {
                        const { status, nominationId, adminRemarks, validatorId } = payload.payload;

                        this.logger.info(`Validator nomination ${status} for ${payload.payload.email}. Syncing local status...`);

                        // Always sync the status locally
                        await this.validatorRepo.updateStatus(nominationId, status, adminRemarks, validatorId);

                        if (status === 'APPROVED') {
                            this.logger.info(`Starting onboarding for ${payload.payload.email}...`);
                            await this.onboardHandler.execute(payload.payload);
                        }
                    }
                } catch (err: any) {
                    this.logger.error(`Failed to process admin event: ${err.message}`);
                }
            }
        });

        this.logger.info('AdminEventsConsumer started and listening to validator-events');
    }
}
