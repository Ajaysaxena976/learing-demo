import { PrismaClient } from './infrastructure/db/prisma/generated';
import * as crypto from 'crypto';

import * as dotenv from 'dotenv';
import * as path from 'path';

// Explicitly load .env from app root
dotenv.config({ path: path.join(__dirname, '../.env') });

const prisma = new PrismaClient();

async function main() {
    console.log('Seeding RBAC...');

    // 1. Create Permissions
    const permissions = [
        'admin.create', 'admin.read', 'admin.update', 'admin.delete',
        'role.create', 'role.read', 'role.update', 'role.delete',
        'permission.read'
    ];

    const permissionRecords = [];
    for (const slug of permissions) {
        const p = await prisma.permission.upsert({
            where: { slug },
            update: {},
            create: {
                id: crypto.randomUUID(),
                slug,
                description: `Permission to ${slug}`
            }
        });
        permissionRecords.push(p);
    }

    // 2. Create SUPER_ADMIN Role
    const superAdminRole = await prisma.role.upsert({
        where: { name: 'SUPER_ADMIN' },
        update: {},
        create: {
            id: crypto.randomUUID(),
            name: 'SUPER_ADMIN',
            description: 'Super Administrator with full access',
            isStatic: true
        }
    });

    // 3. Assign Permissions
    for (const p of permissionRecords) {
        await prisma.rolePermission.upsert({
            where: {
                roleId_permissionId: {
                    roleId: superAdminRole.id,
                    permissionId: p.id
                }
            },
            update: {},
            create: {
                roleId: superAdminRole.id,
                permissionId: p.id
            }
        });
    }

    console.log('Seeding Complete. SUPER_ADMIN Role ID:', superAdminRole.id);
}

main()
    .catch(e => {
        console.error(e);
        process.exit(1);
    })
    .finally(async () => await prisma.$disconnect());
