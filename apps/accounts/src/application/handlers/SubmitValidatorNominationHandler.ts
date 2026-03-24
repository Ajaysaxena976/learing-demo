import { SubmitValidatorNomination } from '../commands/SubmitValidatorNomination';
import { ValidatorNominationRepository } from '../../infrastructure/db/repositories/ValidatorNominationRepository';
import { EmailVerificationRepository } from '../../infrastructure/db/repositories/EmailVerificationRepository';
import { OutboxRepository } from '../../infrastructure/db/repositories/OutboxRepository';

export class SubmitValidatorNominationHandler {
    constructor(
        private readonly nominationRepo: ValidatorNominationRepository,
        private readonly verificationRepo: EmailVerificationRepository,
        private readonly outboxRepo: OutboxRepository
    ) { }

    async execute(command: SubmitValidatorNomination): Promise<any> {
        const {
            email, firstName, lastName, mobileNumber, country,
            ...details
        } = command;

        // 1. Pre-check: Verify email exists and is verified specifically for 'validator' context
        const verification = await this.verificationRepo.findByEmail(email);

        console.log(`[SubmitValidatorNominationHandler] [TRACE] VERIFICATION_CHECK | email=${email} | found=${!!verification} | isVerified=${verification?.isVerified} | context=${verification?.context}`);

        if (!verification || !verification.isVerified || verification.context !== 'validator') {
            console.warn(`[SubmitValidatorNominationHandler] [REJECTED] email=${email} | Reason=NOT_VERIFIED_AS_VALIDATOR`);
            throw new Error('Email is not verified for validator role.');
        }

        // 2. Idempotency Check: Check if nomination already exists
        const existingNomination = await this.nominationRepo.findByEmail(email);
        if (existingNomination) {
            if (existingNomination.status === 'APPROVED') {
                throw new Error('This email is already an approved validator.');
            }
            if (existingNomination.status === 'SUBMITTED' || existingNomination.status === 'UNDER_REVIEW') {
                throw new Error('A nomination for this email is already under review.');
            }
        }

        // 3. Save Nomination
        return await this.nominationRepo.executeInTransaction(async (tx) => {
            const nomination = await tx.validatorNomination.upsert({
                where: { email },
                update: {
                    firstName,
                    lastName,
                    mobileNumber,
                    country,
                    nominationDetails: details,
                    status: 'SUBMITTED',
                    updatedAt: new Date()
                },
                create: {
                    email,
                    firstName,
                    lastName,
                    mobileNumber,
                    country,
                    nominationDetails: details,
                    status: 'SUBMITTED'
                }
            });

            await this.outboxRepo.save({
                aggregateType: 'Validator',
                aggregateId: nomination.id,
                eventType: 'ValidatorNominationSubmitted',
                payload: {
                    nominationId: nomination.id,
                    email,
                    firstName,
                    lastName,
                    mobileNumber,
                    country,
                    nominationDetails: details,
                    status: 'SUBMITTED',
                    timestamp: new Date().toISOString()
                }
            }, tx);

            console.log(`[SubmitValidatorNominationHandler] Full nomination submitted for ${email}`);
            return nomination;
        });
    }
}
