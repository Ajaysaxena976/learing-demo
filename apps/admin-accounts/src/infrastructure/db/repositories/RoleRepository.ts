import { BaseRepository } from './BaseRepository';
import { Role } from '../../../domain/entities/Role';
import * as crypto from 'crypto';

export class RoleRepository extends BaseRepository {
    async findById(id: string): Promise<Role | null> {
        const data = await this.prisma.role.findUnique({
            where: { id },
            include: { permissions: { include: { permission: true } } }
        });
        if (!data) return null;

        const perms = data.permissions.map((p: any) => p.permission.slug);
        return new Role(data.id, data.name, perms);
    }

    async findByName(name: string): Promise<Role | null> {
        const data = await this.prisma.role.findUnique({
            where: { name },
            include: { permissions: { include: { permission: true } } }
        });
        if (!data) return null;

        const perms = data.permissions.map((p: any) => p.permission.slug);
        return new Role(data.id, data.name, perms);
    }

    async findAll(): Promise<Role[]> {
        const data = await this.prisma.role.findMany({
            include: { permissions: { include: { permission: true } } }
        });
        return data.map((d: any) => new Role(
            d.id,
            d.name,
            d.permissions.map((p: any) => p.permission.slug)
        ));
    }

    // Helper to add a permission to a role (upserts both permission and link)
    public async addPermission(roleId: string, permissionSlug: string): Promise<void> {
        // Ensure the permission exists
        const permission = await this.prisma.permission.upsert({
            where: { slug: permissionSlug },
            update: {},
            create: {
                id: crypto.randomUUID(),
                slug: permissionSlug,
                description: `Permission to ${permissionSlug}`
            }
        });
        // Link role <-> permission
        await this.prisma.rolePermission.upsert({
            where: {
                roleId_permissionId: { roleId, permissionId: permission.id }
            },
            update: {},
            create: {
                roleId,
                permissionId: permission.id
            }
        });
    }

    async save(role: Role): Promise<void> {
        // Find permission IDs for logic
        const permissionRecords = await this.prisma.permission.findMany({
            where: { slug: { in: role.permissions } }
        });

        await this.prisma.$transaction(async (tx) => {
            // Upsert Role
            await tx.role.upsert({
                where: { id: role.id },
                update: { name: role.name },
                create: { id: role.id, name: role.name }
            });

            // Sync Permissions
            await tx.rolePermission.deleteMany({ where: { roleId: role.id } });

            if (permissionRecords.length > 0) {
                await tx.rolePermission.createMany({
                    data: permissionRecords.map((p: any) => ({
                        roleId: role.id,
                        permissionId: p.id
                    }))
                });
            }
        });
    }

    async delete(id: string): Promise<void> {
        // Prisma will fail if admins implement this role (FK restriction? No, strict mode usually).
        // If we want cascade? NO. restrict.
        await this.prisma.role.delete({ where: { id } });
    }

    async findAllPermissions(): Promise<any[]> {
        return this.prisma.permission.findMany();
    }
}
