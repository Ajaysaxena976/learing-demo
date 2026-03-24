// import { LANGUAGES } from '../../../infrastructure/data/languages.data';
// import { PrismaClient } from '../../../infrastructure/db/prisma/generated';
//  // Adjust path based on where you store the constants

// export async function seedLanguages(prisma: PrismaClient) {
//     console.log('🌐 Seeding languages...');
    
//     let created = 0;
//     let skipped = 0;

//     for (const language of LANGUAGES) {
//         // Check if language already exists by localeCode (which is unique)
//         const existing = await prisma.language.findUnique({
//             where: { localeCode: language.localeCode }
//         });

//         if (!existing) {
//             await prisma.language.create({
//                 data: language
//             });
//             created++;
//             console.log(`  ✅ Created: ${language.languageName} (${language.localeCode}) - ${language.flag}`);
//         } else {
//             skipped++;
//             console.log(`  ⏭️  Skipped (already exists): ${language.languageName} (${language.localeCode})`);
//         }
//     }

//     console.log(`  📊 Summary: ${created} created, ${skipped} skipped`);
//     return { created, skipped };
// }
import { PrismaClient } from '../../../infrastructure/db/prisma/generated';
import { LANGUAGES } from '../../../infrastructure/data/languages.data';

export async function seedLanguages(prisma: PrismaClient) {
    console.log('🌐 Seeding languages...');
    
    let created = 0;
    let skipped = 0;

    for (const language of LANGUAGES) {
        // Check if language exists
        const existing = await prisma.language.findUnique({
            where: { localeCode: language.localeCode }
        });

        if (!existing) {
            // Create new language
            await prisma.language.create({
                data: language
            });
            created++;
            console.log(`  ✅ Created: ${language.languageName} (${language.localeCode}) - ${language.flag}`);
        } else {
            skipped++;
            console.log(`  ⏭️  Skipped (already exists): ${language.languageName} (${language.localeCode})`);
        }
    }

    // Get total count after seeding
    const totalInDb = await prisma.language.count();
    
    console.log(`  📊 Summary: ${created} created, ${skipped} skipped`);
    console.log(`  📈 Total languages in DB: ${totalInDb}`);
    
    return { created, skipped };
}