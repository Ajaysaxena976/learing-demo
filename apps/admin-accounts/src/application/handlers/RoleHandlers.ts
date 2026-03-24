import { RoleRepository } from '../../infrastructure/db/repositories/RoleRepository';
import { Role } from '../../domain/entities/Role';
import { PrismaClient } from '../../infrastructure/db/prisma/generated'; // Direct access for Permissions for now or add PermissionRepo

// COMMANDS
export class CreateRole {
    constructor(public readonly name: string, public readonly permissions: string[]) { }
}

export class UpdateRole {
    constructor(public readonly id: string, public readonly name: string, public readonly permissions: string[]) { }
}

// HANDLERS
export class CreateRoleHandler {
    constructor(private repo: RoleRepository) { }

    async execute(command: CreateRole): Promise<void> {
        const exists = await this.repo.findByName(command.name);
        if (exists) throw new Error(`Role '${command.name}' already exists`);

        // Check if permissions exist? 
        // Logic handled in Repository mostly, but nice to validate.

        const role = Role.create(command.name, command.permissions);
        await this.repo.save(role);
    }
}

export class UpdateRoleHandler {
    constructor(private repo: RoleRepository) { }

    async execute(command: UpdateRole): Promise<void> {
        const role = await this.repo.findById(command.id);
        if (!role) throw new Error('Role not found');
        if (role.name === 'SUPER_ADMIN') throw new Error('Cannot modify SUPER_ADMIN role');

        // We create a new Role domain object with updated state
        // Since Role is immutable-ish (DTO style currently), we recreate it.
        // Or we could method on Role: role.update(...)
        const updatedRole = new Role(role.id, command.name, command.permissions);

        await this.repo.save(updatedRole);
    }
}

export class DeleteRoleHandler {
    constructor(private repo: RoleRepository) { } // Prisma client needed to check usage?

    async execute(id: string): Promise<void> {
        const role = await this.repo.findById(id);
        if (!role) throw new Error('Role not found');
        if (role.name === 'SUPER_ADMIN') throw new Error('Cannot delete SUPER_ADMIN role');

        // TODO: Check if assigned to any user?
        // Let's assume Repository handles DB Constraint (Foreign Key) failure if used.

        // We need delete method in RoleRepository
        // @ts-ignore
        if (this.repo.delete) {
            // @ts-ignore
            await this.repo.delete(id);
        } else {
            throw new Error('Delete not implemented in repository');
        }
    }
}

export class GetRolesHandler {
    constructor(private repo: RoleRepository) { }
    async execute(): Promise<Role[]> {
        return this.repo.findAll();
    }
}

export class GetPermissionsHandler {
    // Quick hack: using repository internal client or need PermissionRepository
    // I'll stick to a simple fetch here or create PermissionRepository later.
    // For now, I'll return empty or implement findAllPermissions in RoleRepo as a helper.
    constructor(private repo: RoleRepository) { }

    async execute(): Promise<any[]> {
        // @ts-ignore
        if (this.repo.findAllPermissions) return this.repo.findAllPermissions();
        return [];
    }
}
