import { PrismaClient } from '../prisma/generated';


const prisma = new PrismaClient();

export class TimezoneRepository {
  async saveMany(timezones: any[]) {
    await prisma.timezone.createMany({
      data: timezones,
      skipDuplicates: true
    });
  }

  async findAllActive() {
    return prisma.timezone.findMany({
      where: { isActive: true },
      orderBy: { offset: 'asc' }
    });
  }

  async count() {
    return prisma.timezone.count();
  }
}
