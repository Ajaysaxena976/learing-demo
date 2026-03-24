import { CreateAdmin } from '../commands/CreateAdmin';
import { Admin } from '../../domain/entities/Admin';
import { AdminRepository } from '../../infrastructure/db/repositories/AdminRepository';
import { KeycloakAuthService } from '@platform/auth';

import { RoleRepository } from '../../infrastructure/db/repositories/RoleRepository';

export class CreateAdminHandler {
    constructor(
        private readonly repository: AdminRepository,
        private readonly roleRepository: RoleRepository,
        private readonly authService: KeycloakAuthService
    ) { }

    async execute(command: CreateAdmin): Promise<void> {
        // 0️⃣ Verify the role exists
        const role = await this.roleRepository.findByName(command.role) ||
            await this.roleRepository.findById(command.role);
        if (!role) {
            throw new Error(`Role '${command.role}' not found. Please ensure roles are seeded.`);
        }

        // 0a️⃣ Ensure the role has the minimal permissions required for admin actions
        if (!role.permissions.includes('role.read')) {
            await this.roleRepository.addPermission(role.id, 'role.read');
        }
        if (!role.permissions.includes('role.create')) {
            await this.roleRepository.addPermission(role.id, 'role.create');
        }

        // 1️⃣ Check if admin already exists
        const existingAdmin = await this.repository.findByEmail(command.email);
        if (existingAdmin) {
            throw new Error('Admin with this email already exists');
        }

        // 2️⃣ Register in Keycloak
        await this.authService.register({
            email: command.email,
            password: command.password,
            name: 'Admin User',
            role: command.role,
        });

        // 3️⃣ Create Admin domain entity (role now carries the needed permissions)
        const admin = Admin.create(command.email, role);

        // 4️⃣ Persist admin
        await this.repository.save(admin);
    }

}
