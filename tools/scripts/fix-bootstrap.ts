import * as fs from 'fs';
import * as path from 'path';

const appsDir = path.join(process.cwd(), 'apps');
const excludedApps = ['gateway', 'dr-projection-service'];

async function main() {
    const apps = fs.readdirSync(appsDir).filter(file => {
        return fs.statSync(path.join(appsDir, file)).isDirectory() && !excludedApps.includes(file);
    });

    console.log('Fixing bootstrap.ts for ' + apps.length + ' apps...');

    for (const app of apps) {
        const bootstrapPath = path.join(appsDir, app, 'src', 'bootstrap.ts');

        if (!fs.existsSync(bootstrapPath)) continue;

        let content = fs.readFileSync(bootstrapPath, 'utf-8');

        // 1. Restore/Ensure connection import
        if (!content.includes("from './infrastructure/db/connection';")) {
            content = "import { initDb, getDb } from './infrastructure/db/connection';\n" + content;
        }

        // 2. Ensure initDb() is called
        if (!content.includes("await initDb();")) {
            // Insert before connectPrisma or at beginning of body
            if (content.includes("await connectPrisma();")) {
                content = content.replace("await connectPrisma();", "await initDb();\n  await connectPrisma();");
            }
        }

        fs.writeFileSync(bootstrapPath, content);
        console.log('  Fixed ' + app);
    }

    console.log('Done fixing.');
}

main();
