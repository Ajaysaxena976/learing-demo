import { LoginUser } from '../commands/LoginUser';
import { UserRepository } from '../../infrastructure/db/repositories/UserRepository';
import { ValidatorNominationRepository } from '../../infrastructure/db/repositories/ValidatorNominationRepository';
import { KeycloakAuthService } from '@platform/auth';
import { ValidationError } from '@platform/observability';
import { UserRole } from '../../domain/constants/roles';

export class LoginValidatorHandler {
    constructor(
        private readonly userRepository: UserRepository,
        private readonly nominationRepo: ValidatorNominationRepository,
        private readonly authService: KeycloakAuthService
    ) { }

    async execute(validatorId: string, email: string, password: string): Promise<any> {
        const normalizedEmail = email.toLowerCase();

        // 1️⃣  Find user by email and validate role and validatorId
        const user = await this.userRepository.findByEmail(normalizedEmail);

        if (!user) {
            throw new ValidationError('User not found with the provided email.');
        }

        if (user.role !== UserRole.VALIDATOR) {
            throw new ValidationError('Access Denied: You are not registered as a Validator.');
        }

        if ((user as any).validatorId !== validatorId) {
            throw new ValidationError('Invalid Validator ID for this account.');
        }

        // 2️⃣  Validate the nomination is APPROVED (optional since they have a validatorId now, but safe to check)
        const nomination = await this.nominationRepo.findByEmail(normalizedEmail);
        if (!nomination || nomination.status !== 'APPROVED') {
            throw new ValidationError(
                `Your nomination is currently "${nomination?.status || 'NOT_FOUND'}". Only validators with an APPROVED nomination can login.`
            );
        }

        // 3️⃣  Authenticate with Keycloak
        const authData = await this.authService.login(normalizedEmail, password);

        if (!user.emailVerified) {
            throw new ValidationError('Email not verified. Please verify your email to login.');
        }

        return {
            ...authData,
            user: {
                id: user.id,
                email: user.email,
                name: user.name,
                role: user.role,
                validatorId: (user as any).validatorId
            },
            nomination: {
                id: nomination.id,
                status: nomination.status,
                firstName: nomination.firstName,
                lastName: nomination.lastName
            }
        };
    }
}
