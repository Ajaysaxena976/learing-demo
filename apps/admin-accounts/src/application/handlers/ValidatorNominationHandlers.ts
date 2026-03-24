import { ValidatorNominationRepository } from '../../infrastructure/db/repositories/ValidatorNominationRepository';
import { OutboxRepository } from '../../infrastructure/db/repositories/OutboxRepository';
import { NominationStatus } from '../../infrastructure/db/prisma/generated';

export class ListValidatorNominationsHandler {
    constructor(private readonly repo: ValidatorNominationRepository) { }
    async execute(query: { status?: any, country?: string, skip?: string, take?: string }) {
        const params = {
            status: query.status,
            country: query.country,
            skip: query.skip ? parseInt(query.skip) : 0,
            take: query.take ? parseInt(query.take) : 50
        };
        return this.repo.findAll(params);
    }
}

export class GetValidatorNominationHandler {
    constructor(private readonly repo: ValidatorNominationRepository) { }
    async execute(id: string) {
        const nomination = await this.repo.findById(id);
        if (!nomination) throw new Error('Nomination not found');
        return nomination;
    }
}

export class ReviewValidatorNominationHandler {
    constructor(
        private readonly repo: ValidatorNominationRepository,
        private readonly outboxRepo: OutboxRepository
    ) { }

    async execute(id: string, status: NominationStatus, adminRemarks?: string) {
        const validStatuses: NominationStatus[] = ['APPROVED', 'REJECTED', 'UNDER_REVIEW'];
        if (!validStatuses.includes(status)) {
            throw new Error(`Invalid status. Must be one of: ${validStatuses.join(', ')}`);
        }

        return this.repo.executeInTransaction(async (tx) => {
            let validatorId: string | undefined;

            if (status === 'APPROVED') {
                // Generate a unique Validator ID (e.g. VAL-ABC1234)
                const randomPart = Math.random().toString(36).substring(2, 8).toUpperCase();
                validatorId = `VAL-${randomPart}`;
            }

            const nomination = await this.repo.updateStatus(id, status, adminRemarks, tx, validatorId);

            await this.outboxRepo.save({
                aggregateType: 'Validator',
                aggregateId: nomination.id,
                eventType: 'ValidatorNominationReviewed',
                payload: {
                    nominationId: nomination.id,
                    email: nomination.email,
                    firstName: nomination.firstName,
                    lastName: nomination.lastName,
                    status,
                    adminRemarks,
                    validatorId: nomination.validatorId,
                    timestamp: new Date().toISOString()
                }
            }, tx);

            return nomination;
        });
    }
}
