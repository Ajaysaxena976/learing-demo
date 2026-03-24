import { LoginAdmin } from '../commands/LoginAdmin'; // Reuse command structure (email, password)
import { AdminRepository } from '../../infrastructure/db/repositories/AdminRepository';
import { KeycloakAuthService } from '@platform/auth';

export class SuperLoginHandler {
    constructor(
        private readonly repository: AdminRepository,
        private readonly authService: KeycloakAuthService
    ) { }

    async execute(command: LoginAdmin): Promise<any> {
        console.log('Super-Admin Login attempt for:', command.email);

        // 1. Authenticate with Keycloak (Base Auth)
        // In the future, this authService.login() call would target a stricter realm or client
        // permitting only MFA/biometrics.
        let authData;
        try {
            authData = await this.authService.login(command.email, command.password);
        } catch (e) {
            throw new Error('Authentication failed');
        }

        // 2. Find admin and Verify SUPER_ADMIN Role
        const admin = await this.repository.findByEmail(command.email);

        if (!admin) {
            throw new Error('Admin account not found');
        }

        if (admin.role.name !== 'SUPER_ADMIN') {
            console.warn(`Security Alert: Non-SuperAdmin ${command.email} tried to access Super Login`);
            throw new Error('Access Denied: This portal is restricted to Super Administrators only.');
        }

        // 3. (Optional) Here you would verify the "More Security Patterns"
        // e.g., Verify OTP, Hardware Key, IP Whitelist etc.

        return {
            ...authData,
            user: {
                id: admin.id.value,
                email: admin.email,
                role: admin.role,
                createdAt: admin.createdAt,
                securityLevel: 'MAXIMUM' // Flag for frontend
            }
        };
    }
}
