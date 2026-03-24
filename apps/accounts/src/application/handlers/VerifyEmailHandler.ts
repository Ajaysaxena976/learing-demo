import { VerifyEmail } from '../commands/VerifyEmail';
import { EmailVerificationRepository } from '../../infrastructure/db/repositories/EmailVerificationRepository';

export class VerifyEmailHandler {
    constructor(
        private readonly verificationRepo: EmailVerificationRepository
    ) { }

    async execute(command: VerifyEmail): Promise<any> {
        console.log(`[VerifyEmailHandler] Attempting verification for token: ${command.token}`);
        const session = await this.verificationRepo.findByToken(command.token);

        if (!session) {
            console.warn(`[VerifyEmailHandler] No session found for token: ${command.token}`);
            throw new Error('Invalid or expired verification token');
        }

        if (new Date() > session.expiresAt) {
            console.warn(`[VerifyEmailHandler] Token expired for: ${session.email}`);
            throw new Error('Verification token has expired');
        }

        await this.verificationRepo.markAsVerified(session.email);
        console.log(`[VerifyEmailHandler] Session for ${session.email} marked as verified`);

        return session;
    }
}
