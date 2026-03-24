import * as fs from 'fs';
import * as path from 'path';

const appsDir = path.join(process.cwd(), 'apps');
const excludedApps = ['gateway', 'dr-projection-service'];

async function main() {
    const apps = fs.readdirSync(appsDir).filter(file => {
        return fs.statSync(path.join(appsDir, file)).isDirectory() && !excludedApps.includes(file);
    });

    console.log('Patching bootstrap.ts for ' + apps.length + ' apps...');

    for (const app of apps) {
        const bootstrapPath = path.join(appsDir, app, 'src', 'bootstrap.ts');

        if (!fs.existsSync(bootstrapPath)) {
            console.warn('  Skipping ' + app + ': bootstrap.ts not found');
            continue;
        }

        let content = fs.readFileSync(bootstrapPath, 'utf-8');

        // 1. Replace imports
        if (content.includes("import { initDb, getDb } from './infrastructure/db/connection';")) {
            content = content.replace(
                "import { initDb, getDb } from './infrastructure/db/connection';",
                "import { connectPrisma, prisma } from './infrastructure/db/prisma/client';"
            );
        } else {
            console.warn('  Warning: Could not find strict DB import in ' + app);
            // Try loose match? No, stricter is better.
        }

        // 2. Replace initDb call
        // Usually: await initDb();
        content = content.replace(/await initDb\(\);/g, 'await connectPrisma();');

        // 3. Replace getDb call
        // Usually: getDb()
        content = content.replace(/getDb\(\)/g, 'prisma');

        fs.writeFileSync(bootstrapPath, content);
        console.log('  Patched ' + app);
    }

    console.log('Done patching.');
}

main();
