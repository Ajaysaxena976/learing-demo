import * as fs from 'fs';
import * as path from 'path';

const rootDir = process.cwd();
const appsDir = path.join(rootDir, 'apps');

const violations: string[] = [];

function scan(dir: string, forbiddenPrisma: string[]) {
    if (!fs.existsSync(dir)) return;
    const files = fs.readdirSync(dir);
    for (const file of files) {
        const fullPath = path.join(dir, file);
        if (fs.statSync(fullPath).isDirectory()) {
            scan(fullPath, forbiddenPrisma);
        } else if (file.endsWith('.ts') || file.endsWith('.js')) {
            const content = fs.readFileSync(fullPath, 'utf-8');
            const relativePath = path.relative(rootDir, fullPath);

            // Rule 1: No new PrismaClient outside prisma.ts
            if (content.includes('new PrismaClient(') &&
                !relativePath.includes('prisma.ts') &&
                !relativePath.includes('generated') &&
                !relativePath.includes('libs/kafka/src/lib/outbox-worker.ts')) {
                violations.push(`[VIOLATION] new PrismaClient() outside prisma.ts: ${relativePath}`);
            }

            // Rule 2: No Prisma imports in forbidden folders
            const isForbiddenPrismaFolder = forbiddenPrisma.some(folder => relativePath.includes(path.sep + folder + path.sep));
            if (isForbiddenPrismaFolder && (content.includes('@prisma/client') || content.includes('/prisma/generated') || content.includes('infrastructure/db/prisma'))) {
                violations.push(`[VIOLATION] Prisma import in forbidden folder: ${relativePath}`);
            }

            // Rule 3: No Kafka Producer in handlers (Magnum Transactional Outbox rule)
            if (relativePath.includes('application' + path.sep + 'handlers') && (content.includes('Producer') || content.includes('kafkajs'))) {
                violations.push(`[VIOLATION] Kafka Producer usage in handler: ${relativePath}`);
            }

            // Rule 4: Controllers touching Prisma
            if (relativePath.includes('api' + path.sep + 'v1') && (content.includes('prisma.') || content.includes('@prisma/client'))) {
                violations.push(`[VIOLATION] Controller/API touching Prisma directly: ${relativePath}`);
            }

            // Rule 5: Projections using Prisma
            if (relativePath.includes('projections') && (content.includes('prisma.') || content.includes('@prisma/client'))) {
                violations.push(`[VIOLATION] Projection using Prisma: ${relativePath}`);
            }
        }
    }
}

async function main() {
    console.log('--- STARTING ENHANCED PRISMA ARCHITECTURE AUDIT ---');
    scan(appsDir, ['domain', 'projections', 'consumers', 'replay']);

    if (violations.length === 0) {
        console.log('✅ No architectural violations found.');
    } else {
        console.log(`❌ Found ${violations.length} violations:`);
        violations.forEach(v => console.log(v));
    }

    fs.writeFileSync('PRISMA_AUDIT_LOG.txt', violations.join('\n'));
}

main();
