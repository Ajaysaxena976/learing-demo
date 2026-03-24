import { PrismaClient } from "../../../infrastructure/db/prisma/generated";
import { YEARS_OF_EXPERIENCE } from "../../../infrastructure/data/yearsOfExperience";

export async function seedYearsOfExperience(prisma: PrismaClient) {
    console.log('📊 Seeding years of experience...');
    
    let created = 0;
    let skipped = 0;

    for (const name of YEARS_OF_EXPERIENCE) {
        const existing = await prisma.yearsOfExperience.findUnique({
            where: { name }
        });

        if (!existing) {
            await prisma.yearsOfExperience.create({
                data: { name }
            });
            created++;
            console.log(`  ✅ Created: ${name}`);
        } else {
            skipped++;
            console.log(`  ⏭️  Skipped (already exists): ${name}`);
        }
    }

    console.log(`  📊 Summary: ${created} created, ${skipped} skipped`);
    return { created, skipped };
}