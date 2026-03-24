import { InitiateVerification } from '../commands/InitiateVerification';
import { EmailVerificationRepository } from '../../infrastructure/db/repositories/EmailVerificationRepository';
import { UserRepository } from '../../infrastructure/db/repositories/UserRepository';
import { ValidatorNominationRepository } from '../../infrastructure/db/repositories/ValidatorNominationRepository';
import crypto from 'crypto';

export class InitiateVerificationHandler {
    constructor(
        private readonly verificationRepo: EmailVerificationRepository,
        private readonly userRepo: UserRepository,
        private readonly validatorRepo: ValidatorNominationRepository // Inject ValidatorRepo
    ) { }

    async execute(command: InitiateVerification): Promise<void> {
        const email = command.email.toLowerCase();
        const role = command.role?.toLowerCase() || 'user';

        console.log("email", email);
        console.log("role", role);
        console.log("command", command);

        // 1. Check if User already exists (Common for all)
        const existingUser = await this.userRepo.findByEmail(email);
        if (existingUser) {
            throw new Error('Email is already registered. Please login.');
        }

        // 2. Validator Specific Checks
        if (role === 'validator') {
            console.log("validator in")
            const existingNomination = await this.validatorRepo.findByEmail(email);
            if (existingNomination) {
                if (existingNomination.status === 'APPROVED') {
                    throw new Error('This email belongs to an existing validator. Please login.');
                }
                if (existingNomination.status === 'UNDER_REVIEW' || existingNomination.status === 'SUBMITTED') {
                    throw new Error('A nomination for this email is already under process.');
                }
                // If REJECTED, allow re-verification to submit a new nomination
            }
        }

        console.log("existingVerification before")
        // 3. Check if a non-expired verification session already exists
        const existingVerification = await this.verificationRepo.findByEmail(email);
        if (existingVerification && new Date() < existingVerification.expiresAt) {
            // Optional: Allow re-sending if it's the same context, but for security we restrict
            throw new Error('Email is already in verification mode. Kindly check your mail and verify or wait for the link to expire.');
        }

        // 4. Generate token & expiry
        const token = crypto.randomBytes(32).toString('hex');
        const expiresAt = new Date();
        expiresAt.setHours(expiresAt.getHours() + 24);

        console.log("token", token);
        console.log("expiresAt", expiresAt);
        // 5. Upsert with Context
        await this.verificationRepo.upsert(email, token, expiresAt, role);

        console.log(`[InitiateVerificationHandler] Verification initiated via Transactional Outbox for ${email} (Role: ${role})`);
    }
}
