import { majorTimeZones } from '../../../infrastructure/data/majorTimezones';
import { PrismaClient } from '../../../infrastructure/db/prisma/generated';

export async function seedTimezones(prisma: PrismaClient) {
  await prisma.timezone.createMany({
    data: majorTimeZones.map(tz => ({
      city: tz.city,
      region: tz.region,
      country: tz.country,
      offset: tz.offset,
      display: tz.display
    })),
    skipDuplicates: true
  });
}
