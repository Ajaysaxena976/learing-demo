import * as fs from 'fs';
import * as path from 'path';

const rootDir = process.cwd();
const appsDir = path.join(rootDir, 'apps');
const libsDir = path.join(rootDir, 'libs');

interface Violation {
    file: string;
    rule: string;
    suggestedFix: string;
}

const violations: Violation[] = [];

function checkFile(filePath: string) {
    const relativePath = path.relative(rootDir, filePath);
    const content = fs.readFileSync(filePath, 'utf-8');

    // Rule: Single Entry for Prisma instantiation
    if (content.includes('new PrismaClient(') && !relativePath.includes('prisma.ts') && !relativePath.includes('generated')) {
        violations.push({
            file: relativePath,
            rule: "FORBIDDEN_PRISMA_INSTANTIATION",
            suggestedFix: "Remove 'new PrismaClient()'. Import the singleton from src/infrastructure/db/prisma.ts instead."
        });
    }

    // Rule: Domain Purity
    if (relativePath.includes(path.sep + 'domain' + path.sep)) {
        if (content.includes('@prisma/client') || content.includes('/prisma/generated') || content.includes('infrastructure/db/prisma')) {
            violations.push({
                file: relativePath,
                rule: "DOMAIN_LAYER_PRISMA_LEAK",
                suggestedFix: "Domain layer must be database-agnostic. Move data access logic to Repositories in infrastructure/db/repositories/."
            });
        }
    }

    // Rule: Projections/API/Consumers restriction
    const restrictedFolders = ['projections', 'api', 'controllers', 'routes', 'consumers'];
    const isRestricted = restrictedFolders.some(f => relativePath.includes(path.sep + f + path.sep));
    if (isRestricted && (content.includes('@prisma/client') || content.includes('/prisma/generated'))) {
        violations.push({
            file: relativePath,
            rule: "IO_LAYER_DIRECT_PRISMA",
            suggestedFix: "Projections, API, and Consumers must not touch Prisma directly. Use Repositories (for writes) or Raw SQL (for projections)."
        });
    }

    // Rule: Libs restriction
    if (relativePath.startsWith('libs' + path.sep) && (content.includes('@prisma/client') || content.includes('/prisma/generated'))) {
        violations.push({
            file: relativePath,
            rule: "SHARED_LIB_PRISMA_DEPENDENCY",
            suggestedFix: "Shared libraries must be database-agnostic. Remove Prisma dependencies from libs."
        });
    }
}

function scan(dir: string) {
    if (!fs.existsSync(dir)) return;
    const files = fs.readdirSync(dir);
    for (const file of files) {
        const fullPath = path.join(dir, file);
        if (fs.statSync(fullPath).isDirectory()) {
            if (file !== 'node_modules' && file !== 'dist' && file !== '.nx' && file !== 'generated') {
                scan(fullPath);
            }
        } else if (file.endsWith('.ts')) {
            checkFile(fullPath);
        }
    }
}

async function main() {
    console.log('🛡️ Running Architecture Guardrails Scan...');
    scan(appsDir);
    scan(libsDir);

    const reportPath = 'architecture-violations.json';
    fs.writeFileSync(reportPath, JSON.stringify(violations, null, 2));

    if (violations.length > 0) {
        console.error(`❌ Found ${violations.length} architecture violations!`);
        console.error(`📝 See ${reportPath} for details.`);
        process.exit(1);
    } else {
        console.log('✅ Architecture is compliant. No violations found.');
    }
}

main();
