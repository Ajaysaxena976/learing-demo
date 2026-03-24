import { AdminRepository } from '../../infrastructure/db/repositories/AdminRepository';
import { RoleRepository } from '../../infrastructure/db/repositories/RoleRepository';

export class AssignRoleHandler {
    constructor(
        private adminRepo: AdminRepository,
        private roleRepo: RoleRepository
    ) { }

    async execute(adminId: string, roleIdentifier: string): Promise<void> {
        // 1. Find Admin
        const admin = await this.adminRepo.findById(adminId);
        if (!admin) throw new Error('Admin not found');

        // 2. Find Role (by ID or Name)
        // This supports sending "SUPER_ADMIN" or "uuid-..."
        const role = await this.roleRepo.findById(roleIdentifier) || await this.roleRepo.findByName(roleIdentifier);
        if (!role) throw new Error(`Role '${roleIdentifier}' not found`);

        // 3. Update Domain Entity
        const updatedAdmin = admin.updateRole(role);

        // 4. Save
        await this.adminRepo.save(updatedAdmin);
    }
}
