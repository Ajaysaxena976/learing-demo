import { UserRepository } from '../../infrastructure/db/repositories/UserRepository';
import { RoleRepository } from '../../infrastructure/db/repositories/RoleRepository';
import { KeycloakAuthService } from '@platform/auth';
import { User } from '../../domain/entities/User';
import { UserRole } from '../../domain/constants/roles';

export class RegisterStaffHandler {
    constructor(
        private readonly userRepository: UserRepository,
        private readonly roleRepository: RoleRepository,
        private readonly authService: KeycloakAuthService
    ) { }

    async execute(command: { instituteId: string, email: string, name: string, password: string, roleId: string }) {
        // 1. Verify Role exists and belongs to Institute
        const role = await this.roleRepository.findById(command.roleId);
        if (!role || role.instituteId !== command.instituteId) {
            throw new Error('Invalid Role ID for this Institute');
        }

        // 2. Check if user exists
        const existingUser = await this.userRepository.findByEmail(command.email);
        if (existingUser) {
            throw new Error('User already exists');
        }

        // 3. Register in Keycloak
        // We register them as "InstituteStaff" or generic "User" in Keycloak. 
        // Their permissions will be derived from the DB role, so the Keycloak role is less critical for granular access, 
        // but useful for basic token gating.
        await this.authService.register({
            email: command.email,
            name: command.name,
            password: command.password,
            role: UserRole.INSTITUTE_STAFF
        });

        // 4. Create local User linked to Institute and Role
        const user = User.create(
            command.email,
            command.name,
            'keycloak-managed',
            UserRole.INSTITUTE_STAFF,
            command.instituteId,
            command.roleId
        );

        await this.userRepository.save(user);
        return user;
    }
}
