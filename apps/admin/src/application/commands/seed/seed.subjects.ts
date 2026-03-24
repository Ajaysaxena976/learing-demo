import * as crypto from 'crypto';
import { PrismaClient } from '../../../infrastructure/db/prisma/generated';
import { SUBJECTS } from "./../../../infrastructure/data/subjects.seed";

export async function seedSubjects(prisma: PrismaClient) {
  console.log('🌱 Seeding subjects...');

  for (const name of SUBJECTS) {
    await prisma.subject.upsert({
      where: { name },
      update: {},
      create: {
        id: crypto.randomUUID(),
        name
      }
    });
  }

  console.log('✅ Subjects seeded');
}
