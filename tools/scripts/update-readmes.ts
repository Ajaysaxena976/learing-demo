import * as fs from 'fs';
import * as path from 'path';

const appsDir = path.join(process.cwd(), 'apps');
const excludedApps = ['gateway', 'dr-projection-service'];

const readmeAppend = `
## Database Access (Prisma)
This service uses Prisma ORM for domain writes and the transactional outbox pattern.
- Schema: \`src/infrastructure/db/prisma/schema.prisma\`
- Client: \`src/infrastructure/db/prisma/client.ts\`

**Rules:**
- Use Prisma for Writes and Outbox.
- Use Raw SQL for complex Projections.
- Do not import Prisma in Domain layer directly (use Repositories).
`;

async function main() {
    const apps = fs.readdirSync(appsDir).filter(file => {
        return fs.statSync(path.join(appsDir, file)).isDirectory() && !excludedApps.includes(file);
    });

    console.log('Updating READMEs for ' + apps.length + ' apps...');

    for (const app of apps) {
        const readmePath = path.join(appsDir, app, 'README.md');

        if (fs.existsSync(readmePath)) {
            fs.appendFileSync(readmePath, readmeAppend);
            console.log('  Updated README for ' + app);
        } else {
            // Create if missing
            fs.writeFileSync(readmePath, `# ${app}\n${readmeAppend}`);
            console.log('  Created README for ' + app);
        }
    }

    console.log('Done.');
}

main();
