import { UserRepository } from '../../infrastructure/db/repositories/UserRepository';
import { ValidatorNominationRepository } from '../../infrastructure/db/repositories/ValidatorNominationRepository';
import { KeycloakAuthService } from '@platform/auth';
import { User } from '../../domain/entities/User';
import { OutboxRepository } from '../../infrastructure/db/repositories/OutboxRepository';
import * as crypto from 'crypto';
import { UserRole } from '../../domain/constants/roles';

export class OnboardValidatorHandler {
    constructor(
        private readonly userRepository: UserRepository,
        private readonly outboxRepository: OutboxRepository,
        private readonly authService: KeycloakAuthService,
        private readonly validatorRepository: ValidatorNominationRepository
    ) { }

    async execute(payload: any): Promise<void> {
        const { email, firstName, lastName, nominationId, validatorId } = payload;
        const name = `${firstName} ${lastName}`;

        // 2. Generate secure random password
        const password = crypto.randomBytes(8).toString('hex');

        // 1. Check if user already exists
        const existingUser = await this.userRepository.findByEmail(email);
        if (existingUser) {
            console.warn(`[OnboardValidatorHandler] User ${email} already exists. Updating credentials and role, and sending onboarding email.`);

            try {
                // Update credentials and role in Keycloak
                if (typeof (this.authService as any).updateUserCredentialsAndRole === 'function') {
                    await (this.authService as any).updateUserCredentialsAndRole(email, password, UserRole.VALIDATOR);
                    console.log(`[OnboardValidatorHandler] Keycloak credentials and role updated for existing user ${email}`);
                }
            } catch (err: any) {
                console.error(`[OnboardValidatorHandler] Failed to update Keycloak for existing user: ${err.message}`);
            }

            await this.userRepository.executeInTransaction(async (tx) => {
                // Update local role to ensure they are a validator
                await tx.user.update({
                    where: { email },
                    data: {
                        role: UserRole.VALIDATOR,
                        password,
                        validatorId: validatorId || undefined
                    }
                });

                // Emit ValidatorApproved event with new credentials
                await this.outboxRepository.save({
                    aggregateType: 'Validator',
                    aggregateId: nominationId || existingUser.id.value,
                    eventType: 'ValidatorApproved',
                    payload: {
                        email,
                        firstName,
                        lastName,
                        password,
                        validatorId: validatorId || (existingUser as any).validatorId,
                        loginLink: process.env.FRONTEND_URL || 'http://localhost:4200/login',
                        timestamp: new Date().toISOString()
                    }
                }, tx);
            });

            // Sync status
            try {
                if (nominationId) {
                    await this.validatorRepository.updateStatus(nominationId, 'APPROVED', 'Syncing approved status during re-onboarding', validatorId);
                }
            } catch (err) {
                console.warn(`[OnboardValidatorHandler] Could not update nomination status for existing user ${email}:`, err);
            }

            console.log(`[OnboardValidatorHandler] Re-onboarding complete for returning user ${email}`);
            return;
        }

        // 3. Register in Keycloak
        let authManaged = false;
        try {
            await this.authService.register({
                email,
                name,
                password,
                role: UserRole.VALIDATOR
            });
            authManaged = true;
            console.log(`[OnboardValidatorHandler] Keycloak registration successful for ${email}`);
        } catch (err: any) {
            console.error(`[OnboardValidatorHandler] Keycloak registration failed: ${err.message}`);
        }

        // 4. Create local User record inside a transaction
        await this.userRepository.executeInTransaction(async (tx) => {
            const user = User.create(
                email,
                name,
                authManaged ? 'keycloak-managed' : 'credential-not-synced',
                UserRole.VALIDATOR
            );

            // Bypass some domain constraints if needed via casting
            (user as any).emailVerified = true;
            (user as any).status = 'ACTIVE';

            await tx.user.create({
                data: {
                    id: user.id.value,
                    email: user.email,
                    name: user.name,
                    password: user.password,
                    role: user.role as string,
                    emailVerified: true,
                    status: 'ACTIVE',
                    kycStatus: 'VERIFIED',
                    validatorId: validatorId || undefined
                }
            });

            // 5. Emit ValidatorApproved event with credentials
            await this.outboxRepository.save({
                aggregateType: 'Validator',
                aggregateId: nominationId || user.id.value,
                eventType: 'ValidatorApproved',
                payload: {
                    email,
                    firstName,
                    lastName,
                    password, // CRITICAL: This allows notification service to send the password once
                    validatorId,
                    loginLink: process.env.FRONTEND_URL || 'http://localhost:4200/login',
                    timestamp: new Date().toISOString()
                }
            }, tx);
        });

        // Sync status
        try {
            if (nominationId) {
                await this.validatorRepository.updateStatus(nominationId, 'APPROVED', 'Syncing approved status during onboarding', validatorId);
            }
        } catch (err) {
            console.warn(`[OnboardValidatorHandler] Could not update nomination status for new user ${email}:`, err);
        }

        console.log(`[OnboardValidatorHandler] Onboarding complete for ${email}`);
    }
}
