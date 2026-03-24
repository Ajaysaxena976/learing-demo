import { RoleRepository } from '../../infrastructure/db/repositories/RoleRepository';

export class CreateRoleHandler {
    constructor(private readonly roleRepository: RoleRepository) { }

    async execute(command: { instituteId: string, name: string, permissions: string[], description?: string }) {
        // Simple creation, could add validation to check for duplicate names within the institute
        return this.roleRepository.save({
            instituteId: command.instituteId,
            name: command.name,
            permissions: command.permissions,
            description: command.description
        });
    }
}
