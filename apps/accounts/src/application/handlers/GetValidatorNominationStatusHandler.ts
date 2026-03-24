import { ValidatorNominationRepository } from '../../infrastructure/db/repositories/ValidatorNominationRepository';
import { ValidationError } from '@platform/observability';

export class GetValidatorNominationStatusHandler {
    constructor(
        private readonly nominationRepo: ValidatorNominationRepository
    ) { }

    async execute(nominationId: string): Promise<any> {
        const nomination = await this.nominationRepo.findById(nominationId);

        if (!nomination) {
            throw new ValidationError('Nomination not found with the provided ID.');
        }

        return {
            id: nomination.id,
            email: nomination.email,
            status: nomination.status,
            adminRemarks: nomination.adminRemarks,
            createdAt: nomination.createdAt,
            updatedAt: nomination.updatedAt
        };
    }
}
