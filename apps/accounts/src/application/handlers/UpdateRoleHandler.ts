import { RoleRepository } from '../../infrastructure/db/repositories/RoleRepository';

export class UpdateRoleHandler {
    constructor(private readonly roleRepository: RoleRepository) { }

    async execute(command: { instituteId: string, roleId: string, name?: string, permissions?: string[], description?: string }) {
        // 1. Verify Role exists and belongs to Institute
        const role = await this.roleRepository.findById(command.roleId);

        if (!role) {
            throw new Error('Role not found');
        }

        if (role.instituteId !== command.instituteId) {
            throw new Error('Unauthorized: Role does not belong to this institute');
        }

        // 2. Update Role
        return this.roleRepository.update(command.roleId, {
            name: command.name,
            permissions: command.permissions,
            description: command.description
        });
    }
}
