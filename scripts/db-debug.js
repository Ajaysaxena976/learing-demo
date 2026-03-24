const { PrismaClient } = require('./apps/accounts/src/infrastructure/db/prisma/generated');
const prisma = new PrismaClient();

async function checkDb() {
    try {
        console.log('--- Database Table Check ---');
        const tables = await prisma.$queryRaw`SELECT table_name FROM information_schema.tables WHERE table_schema = 'public'`;
        console.log('Tables in public schema:', tables.map(t => t.table_name));

        console.log('\n--- Users Table Count ---');
        const userCount = await prisma.user.count();
        console.log('Total users:', userCount);

        console.log('\n--- Recent Users ---');
        const users = await prisma.user.findMany({ take: 5, orderBy: { registrationDate: 'desc' } });
        console.log(JSON.stringify(users, null, 2));

    } catch (e) {
        console.error('DB Check Failed:', e);
    } finally {
        await prisma.$disconnect();
    }
}

checkDb();
