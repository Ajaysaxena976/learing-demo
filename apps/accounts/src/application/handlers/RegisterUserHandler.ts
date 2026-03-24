import { RegisterUser } from '../commands/RegisterUser';
import { User } from '../../domain/entities/User';
import { UserRepository } from '../../infrastructure/db/repositories/UserRepository';
import { EmailVerificationRepository } from '../../infrastructure/db/repositories/EmailVerificationRepository';
import { KeycloakAuthService } from '@platform/auth';

export class RegisterUserHandler {
    constructor(
        private readonly userRepository: UserRepository,
        private readonly verificationRepo: EmailVerificationRepository,
        private readonly authService: KeycloakAuthService
    ) { }

    async execute(command: RegisterUser): Promise<any> {
        const email = command.email.toLowerCase();
        // 0️⃣ Check if user already exists (Priority Error)
        const existingUser = await this.userRepository.findByEmail(email);
        if (existingUser) {
            throw new Error('This email is already associated with an account. Please login instead.');
        }

        if (!command.token) {
            throw new Error('Email verification token is required for registration.');
        }

        const verification = await this.verificationRepo.findByToken(command.token);

        console.log(`[RegisterUserHandler] Verification Record for ${email}:`, {
            exists: !!verification,
            isVerified: verification?.isVerified,
            matchesEmail: verification?.email === email,
            expiresAt: verification?.expiresAt
        });

        if (!verification) {
            throw new Error('Invalid registration token. Please request a new verification link.');
        }

        if (!verification.isVerified) {
            console.warn(`[RegisterUserHandler] Attempted registration with unverified token for: ${email}`);
            throw new Error('Email not verified. You must click the verification link in your email before completing registration.');
        }

        if (verification.email !== email) {
            throw new Error('Token email mismatch. Please use the token matching your email address.');
        }

        if (new Date() > verification.expiresAt) {
            throw new Error('Verification session has expired. Please request a new link.');
        }


        const attributes: Record<string, string> = {};
        if (command.instituteName) attributes.instituteName = command.instituteName;
        if (command.instituteType) attributes.instituteType = command.instituteType;

        await this.authService.register({
            email: email,
            name: command.name,
            password: command.password,
            role: command.role,
            attributes
        });

        const user = User.create(
            email,
            command.name,
            'keycloak-managed',
            command.role
        );

        (user as any).emailVerified = true;
        (user as any).status = 'ACTIVE';

        await this.userRepository.save(user);
        await this.verificationRepo.delete(email);

        console.log(`[RegisterUserHandler] Finalized registration for verified user: ${email}`);

        // 6️⃣ Auto-login to return tokens immediately
        const authData = await this.authService.login(email, command.password);

        return {
            ...authData,
            user: {
                id: user.id.value,
                email: email,
                name: command.name,
                role: command.role
            }
        };
    }
}
