import { LoginAdmin } from '../commands/LoginAdmin';
import { AdminRepository } from '../../infrastructure/db/repositories/AdminRepository';
import { KeycloakAuthService } from '@platform/auth';

export class LoginAdminHandler {
    constructor(
        private readonly repository: AdminRepository,
        private readonly authService: KeycloakAuthService
    ) { }

    async execute(command: LoginAdmin): Promise<any> {
        console.log('Login attempt for:', command.email);
        // 1. Auth with Keycloak
        let authData;
        try {
            authData = await this.authService.login(command.email, command.password);
            console.log('Keycloak Auth Success');
        } catch (e) {
            console.error('Keycloak Auth Failed', e);
            throw e;
        }

        // 2. Find admin in local DB
        const admin = await this.repository.findByEmail(command.email);
        console.log('Local DB Search Result:', admin ? 'Found ' + admin.id.value : 'Not Found');

        if (!admin) {
            throw new Error('Admin not found in local system');
        }

        return {
            ...authData,
            user: {
                id: admin.id.value,
                email: admin.email,
                role: admin.role,
                createdAt: admin.createdAt
            }
        };
    }
}
