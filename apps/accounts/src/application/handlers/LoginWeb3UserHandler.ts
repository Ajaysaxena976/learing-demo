import { LoginWeb3User } from '../commands/LoginWeb3User';
import { UserRepository } from '../../infrastructure/db/repositories/UserRepository';
import { KeycloakAuthService } from '@platform/auth';
import { NotFoundError } from '@platform/observability';

export class LoginWeb3UserHandler {
    constructor(
        private readonly userRepository: UserRepository,
        private readonly authService: KeycloakAuthService
    ) { }

    async execute(command: LoginWeb3User): Promise<any> {
        const { walletAddress, isWeb3 } = command;

        if (!isWeb3) {
            throw new Error('This flow is only for Web3 logins.');
        }

        // 1. Check if user exists in DB
        const existingUser = await this.userRepository.findByWalletAddress(walletAddress);
        if (!existingUser) {
            throw new NotFoundError(`User with wallet ${walletAddress} not found. Please register first.`);
        }

        // 2. Perform Passwordless Login (via Admin Impersonation)
        console.log(`[LoginWeb3] Attempting Keycloak login for: ${walletAddress}`);

        let authData: any;
        try {
            authData = await this.authService.exchangeToken(walletAddress);
        } catch (error: any) {
            console.error(`[LoginWeb3] Login failed: ${error.message}`);

            // Self-Healing: If user missing in Keycloak but exists in DB, re-create in Keycloak
            if (error.message.includes('could not be located') || error.message.includes('User lookup failed')) {
                console.warn(`[LoginWeb3] User ${walletAddress} missing in Keycloak. Attempting self-healing (re-registration)...`);

                try {
                    const keycloakUserId = await this.authService.registerWeb3({
                        walletAddress,
                        email: existingUser.email,
                        name: existingUser.name,
                        role: existingUser.role,
                        attributes: { isWeb3: 'true' }
                    });
                    // Retry login with the new userId
                    authData = await this.authService.exchangeToken(walletAddress, keycloakUserId);
                } catch (regError: any) {
                    console.error(`[LoginWeb3] Self-healing failed: ${regError.message}`);
                    throw error; // Throw original error if healing fails
                }
            } else {
                throw error;
            }
        }

        return {
            ...authData,
            user: {
                id: existingUser.id,
                email: existingUser.email,
                name: existingUser.name,
                role: existingUser.role,
                walletAddress
            }
        };
    }
}
