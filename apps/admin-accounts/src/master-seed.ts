// import { PrismaClient } from './infrastructure/db/prisma/generated';
// import * as crypto from 'crypto';
// import * as dotenv from 'dotenv';
// import * as path from 'path';

// // Load .env
// dotenv.config({ path: path.join(__dirname, '../.env') });

// const prisma = new PrismaClient();

// async function main() {
//     console.log('🚀 Starting Master Seed Process...');

//     // 1. Seed Security Questions
//     console.log('\n--- 1. Seeding Security Questions ---');
//     try {
//         const questions = require('./data/security-questions.json');
//         let createdCount = 0;
//         let skippedCount = 0;

//         for (const item of questions) {
//             const exists = await prisma.securityQuestion.findFirst({
//                 where: { question: item.q }
//             });

//             if (!exists) {
//                 await prisma.securityQuestion.create({
//                     data: {
//                         id: crypto.randomUUID(),
//                         question: item.q,
//                         answer: item.a
//                     }
//                 });
//                 createdCount++;
//             } else {
//                 skippedCount++;
//             }
//         }
//         console.log(`✅ Questions: ${createdCount} created, ${skippedCount} skipped (already exist).`);
//     } catch (e: any) {
//         console.warn('⚠️ Could not seed questions (check if data/security-questions.json exists):', e.message);
//     }

//     // 2. Seed RBAC
//     console.log('\n--- 2. Seeding RBAC (Roles & Permissions) ---');
//     const permissions = [
//         'admin.create', 'admin.read', 'admin.update', 'admin.delete',
//         'role.create', 'role.read', 'role.update', 'role.delete',
//         'permission.read'
//     ];

//     const permissionRecords = [];
//     for (const slug of permissions) {
//         const p = await prisma.permission.upsert({
//             where: { slug },
//             update: {},
//             create: {
//                 id: crypto.randomUUID(),
//                 slug,
//                 description: `Permission to ${slug}`
//             }
//         });
//         permissionRecords.push(p);
//     }

//     const superAdminRole = await prisma.role.upsert({
//         where: { name: 'SUPER_ADMIN' },
//         update: {},
//         create: {
//             id: crypto.randomUUID(),
//             name: 'SUPER_ADMIN',
//             description: 'Super Administrator with full access',
//             isStatic: true
//         }
//     });

//     for (const p of permissionRecords) {
//         await prisma.rolePermission.upsert({
//             where: {
//                 roleId_permissionId: {
//                     roleId: superAdminRole.id,
//                     permissionId: p.id
//                 }
//             },
//             update: {},
//             create: {
//                 roleId: superAdminRole.id,
//                 permissionId: p.id
//             }
//         });
//     }
//     console.log('✅ RBAC: SUPER_ADMIN role and permissions are ready.');

//     // 3. Seed Super Admin User
//     console.log('\n--- 3. Seeding Super Admin User ---');
//     const email = 'superadmin@yopmail.com';
//     const password = 'SuperAdmin@123';

//     const admin = await prisma.admin.upsert({
//         where: { email },
//         update: {
//             roleId: superAdminRole.id,
//             password: password
//         },
//         create: {
//             id: crypto.randomUUID(),
//             email,
//             roleId: superAdminRole.id,
//             password: password,
//             createdAt: new Date()
//         }
//     });

//     console.log(`✅ Admin: User ${email} seeded with SUPER_ADMIN role.`);
//     console.log(`🌟 User ID: ${admin.id}`);

//     console.log('\n✨ MASTER SEEDING COMPLETE! ✨');
//     console.log('----------------------------------------------------');
//     console.log('IMPORTANT: This script seeds the local PostgreSQL database.');
//     console.log('Ensure you also have the following user in Keycloak for authentication:');
//     console.log(`Email: ${email}`);
//     console.log(`Password: ${password}`);
//     console.log('----------------------------------------------------');
// }

// main()
//     .catch(e => {
//         console.error('\n❌ Seeding Failed:', e);
//         process.exit(1);
//     })
//     .finally(async () => await prisma.$disconnect());
import { PrismaClient } from './infrastructure/db/prisma/generated';
import * as crypto from 'crypto';
import * as dotenv from 'dotenv';
import * as path from 'path';
import { UserRole } from './domain/constants/roles';
 // <-- adjust path if needed

// Load .env
dotenv.config({ path: path.join(__dirname, '../.env') });

const prisma = new PrismaClient();

async function main() {
    console.log('🚀 Starting Master Seed Process...');

    // =====================================================
    // 1. Seed Security Questions
    // =====================================================
    console.log('\n--- 1. Seeding Security Questions ---');
    try {
        const questions = require('./data/security-questions.json');
        let createdCount = 0;
        let skippedCount = 0;

        for (const item of questions) {
            const exists = await prisma.securityQuestion.findFirst({
                where: { question: item.q }
            });

            if (!exists) {
                await prisma.securityQuestion.create({
                    data: {
                        id: crypto.randomUUID(),
                        question: item.q,
                        answer: item.a
                    }
                });
                createdCount++;
            } else {
                skippedCount++;
            }
        }

        console.log(`✅ Questions: ${createdCount} created, ${skippedCount} skipped.`);
    } catch (e: any) {
        console.warn(
            '⚠️ Could not seed questions (check if data/security-questions.json exists):',
            e.message
        );
    }

    // =====================================================
    // 2. Seed Permissions
    // =====================================================
    console.log('\n--- 2. Seeding Permissions ---');

    const permissions = [
        'admin.create',
        'admin.read',
        'admin.update',
        'admin.delete',
        'role.create',
        'role.read',
        'role.update',
        'role.delete',
        'permission.read'
    ];

    const permissionRecords = [];

    for (const slug of permissions) {
        const permission = await prisma.permission.upsert({
            where: { slug },
            update: {},
            create: {
                id: crypto.randomUUID(),
                slug,
                description: `Permission to ${slug}`
            }
        });

        permissionRecords.push(permission);
    }

    console.log(`✅ ${permissionRecords.length} permissions ready.`);

    // =====================================================
    // 3. Seed Roles (from Enum)
    // =====================================================
    console.log('\n--- 3. Seeding Roles ---');

    const rolesToSeed = Object.values(UserRole);

    const roleRecords: Record<string, any> = {};

    for (const roleName of rolesToSeed) {
        const role = await prisma.role.upsert({
            where: { name: roleName },
            update: {},
            create: {
                id: crypto.randomUUID(),
                name: roleName,
                description: `${roleName} role`,
                isStatic: roleName === UserRole.SUPER_ADMIN
            }
        });

        roleRecords[roleName] = role;
    }

    console.log(`✅ Roles seeded: ${rolesToSeed.join(', ')}`);

    // =====================================================
    // 4. Attach All Permissions to SUPER_ADMIN
    // =====================================================
    console.log('\n--- 4. Attaching Permissions to SUPER_ADMIN ---');

    const superAdminRole = roleRecords[UserRole.SUPER_ADMIN];

    for (const permission of permissionRecords) {
        await prisma.rolePermission.upsert({
            where: {
                roleId_permissionId: {
                    roleId: superAdminRole.id,
                    permissionId: permission.id
                }
            },
            update: {},
            create: {
                roleId: superAdminRole.id,
                permissionId: permission.id
            }
        });
    }

    console.log('✅ SUPER_ADMIN permissions configured.');

    // =====================================================
    // 5. Seed Super Admin User
    // =====================================================
    console.log('\n--- 5. Seeding Super Admin User ---');

    const email = 'superadmin@yopmail.com';
    const password = 'SuperAdmin@123';

    const admin = await prisma.admin.upsert({
        where: { email },
        update: {
            roleId: superAdminRole.id,
            password
        },
        create: {
            id: crypto.randomUUID(),
            email,
            roleId: superAdminRole.id,
            password,
            createdAt: new Date()
        }
    });

    console.log(`✅ Admin: ${email} seeded with SUPER_ADMIN role.`);
    console.log(`🌟 User ID: ${admin.id}`);

    // =====================================================
    // Done
    // =====================================================
    console.log('\n✨ MASTER SEEDING COMPLETE! ✨');
    console.log('----------------------------------------------------');
    console.log('IMPORTANT: This seeds the local PostgreSQL database.');
    console.log('Ensure this user also exists in Keycloak:');
    console.log(`Email: ${email}`);
    console.log(`Password: ${password}`);
    console.log('----------------------------------------------------');
}

main()
    .catch(e => {
        console.error('\n❌ Seeding Failed:', e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });