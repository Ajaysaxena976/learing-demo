import { BaseRepository } from './BaseRepository';
import { OutboxRepository } from './OutboxRepository';
import { env } from '../../../config/env';

export class EmailVerificationRepository extends BaseRepository {
    constructor(private readonly outboxRepository: OutboxRepository) {
        super();
    }

    async findByEmail(email: string): Promise<any | null> {
        return this.prisma.emailVerification.findUnique({
            where: { email }
        });
    }

    async findByToken(token: string): Promise<any | null> {
        return this.prisma.emailVerification.findUnique({
            where: { token }
        });
    }

    async upsert(email: string, token: string, expiresAt: Date, context: string = 'user'): Promise<void> {
        // Build the correct verification link AT SOURCE (accounts service).
        const verificationLink = context === 'validator'
            ? `${env.gatewayUrl}/validator/verify-email?token=${token}`
            : `${env.gatewayUrl}/verify-email?token=${token}`;

        console.log(`[EmailVerificationRepository] [TRACE] UPSERT_REQUESTED | email=${email} | context=${context} | builtLink=${verificationLink}`);

        await this.executeInTransaction(async (tx) => {
            // 1. Database Persistence
            await tx.emailVerification.upsert({
                where: { email },
                update: { token, expiresAt, isVerified: false, context },
                create: { email, token, expiresAt, isVerified: false, context }
            });

            // 2. Outbox Persistence (Event Sourcing Pattern)
            // Changing eventType for Validators so the remote staging cluster doesn't steal the event!
            const aggregateType = context === 'validator' ? 'Validator' : 'User';
            const eventType = context === 'validator' ? 'ValidatorVerificationRequested' : 'VerificationRequested';

            await this.outboxRepository.save({
                aggregateType: aggregateType,
                aggregateId: email,
                eventType: eventType,
                payload: {
                    email,
                    token,
                    context,
                    verificationLink,
                    timestamp: new Date().toISOString()
                }
            }, tx);

            console.log(`[EmailVerificationRepository] TRANSACTION_COMMITTED: ${email} | link_sent_to_outbox: true`);
        });
    }

    async markAsVerified(email: string): Promise<void> {
        await this.prisma.emailVerification.update({
            where: { email },
            data: { isVerified: true }
        });
    }

    async delete(email: string): Promise<void> {
        await this.prisma.emailVerification.delete({
            where: { email }
        });
    }
}
