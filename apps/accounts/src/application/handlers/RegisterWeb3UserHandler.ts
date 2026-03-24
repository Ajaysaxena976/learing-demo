import { RegisterWeb3User } from '../commands/RegisterWeb3User';
import { User } from '../../domain/entities/User';
import { UserRepository } from '../../infrastructure/db/repositories/UserRepository';
import { KeycloakAuthService } from '@platform/auth';

export class RegisterWeb3UserHandler {
    constructor(
        private readonly userRepository: UserRepository,
        private readonly authService: KeycloakAuthService
    ) { }

    async execute(command: RegisterWeb3User): Promise<any> {
        const { walletAddress, role, isWeb3 } = command;

        if (!isWeb3) {
            throw new Error('This flow is only for Web3 registrations.');
        }

        // 1. Check if user already exists in DB
        const existingUser = await this.userRepository.findByWalletAddress(walletAddress);
        if (existingUser) {
            // If user exists, we treat this as a Login (Auto-login)
            const authData = await this.authService.exchangeToken(walletAddress);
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

        // 2. Prepare Placeholder Info
        const displayName = `User ${walletAddress.substring(0, 6)}`;
        const placeholderEmail = `${walletAddress.toLowerCase()}@magnummeta.com`;

        // 3. Register in Keycloak (Passwordless)
        const keycloakUserId = await this.authService.registerWeb3({
            walletAddress,
            email: placeholderEmail,
            name: displayName,
            role: role,
            attributes: { isWeb3: 'true' }
        });

        // 4. Save in Local Database
        const user = User.create(
            placeholderEmail,
            displayName,
            'password-not-required', // Updated placeholder
            role
        );

        // Map extra fields manually since User entity might be strict
        (user as any).emailVerified = true;
        (user as any).status = 'ACTIVE';

        await this.userRepository.save(user);

        // 5. Initialize Wallet Record in Local DB
        // We use the update method to upsert wallet because 'save' only handles the User table in this repo
        await this.userRepository.update(user.id.value, {
            wallet: {
                walletAddress,
                walletType: 'WALLET_CONNECT',
                balance: 0,
                rewardPoints: 0
            }
        });

        // 6. Get Tokens via Exchange (Since no password was set)
        // Pass keycloakUserId to avoid lookup race conditions
        const authData = await this.authService.exchangeToken(walletAddress, keycloakUserId);

        return {
            ...authData,
            user: {
                id: user.id.value,
                email: placeholderEmail,
                name: displayName,
                role: role
            }
        };
    }
}
