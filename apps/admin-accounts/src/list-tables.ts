import { PrismaClient } from './infrastructure/db/prisma/generated';
import * as dotenv from 'dotenv';
import * as path from 'path';

dotenv.config({ path: path.join(__dirname, '../.env') });
const prisma = new PrismaClient();

async function main() {
    const tables: any[] = await prisma.$queryRaw`SELECT table_name FROM information_schema.tables WHERE table_schema = 'public'`;
    console.log('Tables found:');
    tables.forEach(t => console.log(`- ${t.table_name}`));
}

main()
    .catch(console.error)
    .finally(() => prisma.$disconnect());
