import * as crypto from 'crypto';
import { PrismaClient } from '../../../infrastructure/db/prisma/generated';
import { EDUCATION_LEVELS } from 'apps/admin/src/infrastructure/data/educationLevels.data';


export async function seedEducationLevels(prisma: PrismaClient) {
  console.log('🌱 Seeding education levels...');

  for (const level of EDUCATION_LEVELS) {
    await prisma.educationLevel.upsert({
      where: { name: level.name },
      update: level,
      create: {
        id: crypto.randomUUID(),
        ...level
      }
    });
  }

  console.log('✅ Education levels seeded');
}
