import { countries } from "../../../infrastructure/data/allCountry.data";
import { PrismaClient } from "apps/admin/src/infrastructure/db/prisma";


export async function seedCountries(prisma: PrismaClient) {
  const data = countries.map((name:any) => ({ 
    name 
  }));
  
  await prisma.country.createMany({
    data,
    skipDuplicates: true
  });
  
  console.log(`✅ Seeded ${countries.length} countries`);
}