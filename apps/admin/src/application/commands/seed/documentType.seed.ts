import { DOCUMENT_TYPES } from "../../../infrastructure/data/documentTypes";
import { PrismaClient } from "apps/admin/src/infrastructure/db/prisma";


export async function seedDocumentTypes(prisma: PrismaClient) {
    console.log('📄 Seeding document types...');
    
    let created = 0;
    let skipped = 0;

    for (const name of DOCUMENT_TYPES) {
        const existing = await prisma.documentType.findUnique({
            where: { name }
        });

        if (!existing) {
            await prisma.documentType.create({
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