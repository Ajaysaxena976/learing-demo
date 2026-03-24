import { LoginUser } from '../commands/LoginUser';
import { UserRepository } from '../../infrastructure/db/repositories/UserRepository';
import { KeycloakAuthService } from '@platform/auth';
import { ValidationError } from '@platform/observability';

export interface LoginResult {
    token: string;
    user: {
        id: string;
        email: string;
        name: string;
        role: string;
    };
}

export class LoginUserHandler {
    constructor(
        private readonly userRepository: UserRepository,
        private readonly authService: KeycloakAuthService
    ) { }

    async execute(command: LoginUser): Promise<any> {
        const email = command.email.toLowerCase();
        // 1️⃣ Auth with Keycloak
        const authData = await this.authService.login(email, command.password);

        // 2️⃣ Find user in local DB to get profile details
        const user = await this.userRepository.findByEmail(email);

        if (user && !user.emailVerified) {
            throw new ValidationError('Email not verified. Please verify your email to login.');
        }

        return {
            ...authData,
            user: user ? {
                id: user.id,
                email: user.email,
                name: user.name,
                role: user.role
            } : { email }
        };
    }
}
