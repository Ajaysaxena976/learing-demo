import { PrismaClient } from './infrastructure/db/prisma/generated';
import * as crypto from 'crypto';
import * as dotenv from 'dotenv';
import * as path from 'path';

// Explicitly load .env from app root
dotenv.config({ path: path.join(__dirname, '../.env') });

const prisma = new PrismaClient();

async function main() {
    console.log('Seeding Super Admin...');

    const email = 'superadmin@yopmail.com';
    const roleName = 'SUPER_ADMIN';

    // 1. Ensure Role Exists
    let role = await prisma.role.findUnique({
        where: { name: roleName }
    });

    if (!role) {
        console.log(`Role ${roleName} not found. Creating...`);
        role = await prisma.role.create({
            data: {
                id: crypto.randomUUID(),
                name: roleName,
                description: 'Super Administrator with full access',
                isStatic: true
            }
        });
        console.log(`Role created: ${role.id}`);
    } else {
        console.log(`Role ${roleName} already exists: ${role.id}`);
    }

    // 2. Ensure Admin Exists
    const admin = await prisma.admin.findUnique({
        where: { email: email }
    });

    if (!admin) {
        console.log(`Admin ${email} not found. Creating...`);
        const newAdmin = await prisma.admin.create({
            data: {
                id: crypto.randomUUID(),
                email: email,
                roleId: role.id,
                // Explicitly storing the password as requested, although usually handled by Keycloak
                password: 'SuperAdmin@123',
                otpCode: null,
                otpExpiresAt: null
            }
        });
        console.log(`Admin created: ${newAdmin.id}`);
    } else {
        console.log(`Admin ${email} already exists: ${admin.id}`);
        // Optional: Update password if needed
        // await prisma.admin.update({ where: { id: admin.id }, data: { password: 'SuperAdmin@123' }});
    }

    // Verify
    const checkUser = await prisma.admin.findUnique({ where: { email } });
    console.log('VERIFICATION:', checkUser ? `User exists with ID ${checkUser.id}` : 'User MISSING after creation!');

    console.log('Super Admin Seeding Complete.');
}

main()
    .catch(e => console.error(e))
    .finally(async () => await prisma.$disconnect());
