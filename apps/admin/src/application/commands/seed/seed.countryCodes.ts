
import { PrismaClient } from '../../../infrastructure/db/prisma/generated';
import { countryCodesDataPart } from '../../../infrastructure/data/country-codes.data';

export async function seedCountryCodes(prisma: PrismaClient) {
  console.log('🌍 Validating country codes...');

  // Fetch existing ISO2 codes from DB
  const existingRecords = await prisma.countryCode.findMany({
    select: { iso2: true }
  });

  const existingIso2Set = new Set(existingRecords.map(r => r.iso2));

  // Detect missing records using UNIQUE KEY (iso2)
  const missingRecords = countryCodesDataPart.filter(
    record => !existingIso2Set.has(record.iso2)
  );

  if (missingRecords.length === 0) {
    console.log('✔ Country codes already up-to-date');
    return;
  }

  console.log(`⚠️ Found ${missingRecords.length} missing country codes. Seeding...`);

  await prisma.countryCode.createMany({
    data: missingRecords,
    skipDuplicates: true
  });

  console.log('✅ Missing country codes seeded');
}
