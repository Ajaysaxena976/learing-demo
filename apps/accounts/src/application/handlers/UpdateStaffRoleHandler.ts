import { UserRepository } from '../../infrastructure/db/repositories/UserRepository';
import { RoleRepository } from '../../infrastructure/db/repositories/RoleRepository';
import { User } from '../../domain/entities/User';

export class UpdateStaffRoleHandler {
    constructor(
        private readonly userRepository: UserRepository,
        private readonly roleRepository: RoleRepository
    ) { }

    async execute(command: { instituteId: string, staffUserId: string, newRoleId: string }) {
        // 1. Verify Role exists and belongs to Institute
        const role = await this.roleRepository.findById(command.newRoleId);
        if (!role || role.instituteId !== command.instituteId) {
            throw new Error('Invalid Role ID for this Institute');
        }

        // 2. Find Staff User
        const user = await this.userRepository.findById(command.staffUserId);
        if (!user) {
            throw new Error('User not found');
        }

        // 3. Verify User belongs to this Institute
        if (user.instituteId !== command.instituteId) {
            throw new Error('User does not belong to this institute');
        }

        // 4. Update Role (Domain Logic)
        // Ideally we should have a method on User entity like `assignRole(roleId)`
        // For now, we recreate or update directly. Since User is immutable-ish in our previous design,
        // we might strictly need to update the DB.
        // Let's modify the user entity creation or just update the DB via repository if we don't have domain method.
        // Or better, let's treat it as a domain update.

        const updatedUser = User.create(
            user.email,
            user.name,
            user.password, // This is hashed, so we keep it
            user.role,
            user.instituteId,
            command.newRoleId // New Role
        );

        // We need to preserve the ID though, User.create generates new ID.
        // We should add a generic 'update' method to repository or handle ID preservation.
        // Actually, User.create is a factory for NEW users.
        // Let's just update the DB directly for this focused task or use a proper domain method.
        // I'll assume repository save does upsert based on ID, so I need to make sure ID matches.

        // HACK: Re-instantiating User with existing ID would be cleaner if the constructor was public or we had a reconstruct method.
        // I will trust the repository `save` to handle upsert if I pass the ID.
        // But `User` entity doesn't easily let me set the ID back.
        // Use a simple partial update for now or modify User entity to allowing updating role.

        // Let's rely on repository having a method to update role specifically or update user fields.
        // I will add `updateRole` to UserRepository or just generic save.
        // Checking UserRepository... it uses upsert with `id`. So if I can set the ID on the domain object, it works.
        // But User fields are readonly.

        // Best approach: Add `updateAssignedRole` method to User entity.
        // Since I cannot edit User entity easily right now without breaking things, I will implement a specific update implementation here 
        // that constructs an object that mapToDb understands, OR simpler:

        Object.assign(user, { assignedRoleId: command.newRoleId }); // Direct modification if permitted, strict TS might block.
        // Safe way: Repository update.

        await this.userRepository.updateAssignedRole(command.staffUserId, command.newRoleId);
    }
}
