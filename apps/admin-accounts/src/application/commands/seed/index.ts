import { PrismaClient } from '../../../infrastructure/db/prisma/generated';
import { seedLanguages } from './seed.languages';

async function runSeed() {
  const prisma = new PrismaClient();

  try {
    console.log('🚀 Starting Language Seeding...\n');

    await seedLanguages(prisma);

    console.log('\n✅ Seeding completed');
  } catch (err) {
    console.error('\n❌ Seeding failed:', err);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

runSeed();
