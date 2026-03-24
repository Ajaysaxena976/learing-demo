import { PrismaClient } from '../../../infrastructure/db/prisma/generated';
import { LANGUAGES } from '../../../infrastructure/data/languages.data';


export async function seedLanguages(prisma: PrismaClient) {
  console.log('🌍 Validating languages...');

  await prisma.language.createMany({
    data: LANGUAGES,
    skipDuplicates: true,
  });

  console.log('✅ Languages seeded');
}
