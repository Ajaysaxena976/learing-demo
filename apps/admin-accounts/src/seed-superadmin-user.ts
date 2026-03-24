import { PrismaClient } from './infrastructure/db/prisma/generated';
import * as crypto from 'crypto';
import * as dotenv from 'dotenv';
import * as path from 'path';

// Load .env
dotenv.config({ path: path.join(__dirname, '../.env') });

const prisma = new PrismaClient();

async function main() {
    console.log('Seeding Super Admin USER...');

    const email = 'superadmin@magnum.com';
    const roleName = 'SUPER_ADMIN';

    // 1. Get Role
    const role = await prisma.role.findUnique({
        where: { name: roleName }
    });

    if (!role) {
        throw new Error(`Role ${roleName} not found. Please run seed.ts first.`);
    }

    // 2. Create/Update Admin
    // Note: Password is NOT stored in DB, it is in Keycloak.
    // This DB record is for Role association.
    const admin = await prisma.admin.upsert({
        where: { email },
        update: {
            roleId: role.id
        },
        create: {
            id: crypto.randomUUID(),
            email,
            roleId: role.id,
            createdAt: new Date()
        }
    });

    console.log(`✅ Super Admin User Seeded/Updated: ${admin.id}`);
}

main()
    .catch(e => {
        console.error(e);
        process.exit(1);
    })
    .finally(async () => await prisma.$disconnect());
