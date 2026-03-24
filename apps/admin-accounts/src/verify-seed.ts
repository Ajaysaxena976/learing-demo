import { PrismaClient } from './infrastructure/db/prisma/generated';
import * as dotenv from 'dotenv';
import * as path from 'path';

dotenv.config({ path: path.join(__dirname, '../.env') });
const prisma = new PrismaClient();

async function check() {
    const email = 'superadmin@yopmail.com';
    const admin = await prisma.admin.findUnique({
        where: { email },
        include: { role: true }
    });

    if (admin) {
        console.log(`✅ Admin Found: ${admin.email}`);
        console.log(`Role: ${admin.role.name}`);
        console.log(`ID: ${admin.id}`);
    } else {
        console.log(`❌ Admin NOT Found: ${email}`);
    }

    const questionCount = await prisma.securityQuestion.count();
    console.log(`Total Security Questions: ${questionCount}`);
}

check()
    .catch(console.error)
    .finally(async () => await prisma.$disconnect());
