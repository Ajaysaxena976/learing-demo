import * as fs from 'fs';
import * as path from 'path';
import { execSync } from 'child_process';

const appsDir = path.join(process.cwd(), 'apps');
const excludedApps = ['gateway', 'dr-projection-service'];

async function main() {
    const apps = fs.readdirSync(appsDir).filter(file => {
        return fs.statSync(path.join(appsDir, file)).isDirectory() && !excludedApps.includes(file);
    });

    console.log('Finalizing Prisma setup for ' + apps.length + ' apps...');

    for (const app of apps) {
        const projectJsonPath = path.join(appsDir, app, 'project.json');
        const schemaPath = path.join(appsDir, app, 'src/infrastructure/db/prisma/schema.prisma');

        if (!fs.existsSync(projectJsonPath)) continue;

        // 1. Update project.json
        try {
            const projectJson = JSON.parse(fs.readFileSync(projectJsonPath, 'utf-8'));

            projectJson.targets = projectJson.targets || {};

            // Add prisma:generate
            projectJson.targets['prisma:generate'] = {
                executor: 'nx:run-commands',
                options: {
                    command: `pnpm exec prisma generate --schema=apps/${app}/src/infrastructure/db/prisma/schema.prisma`,
                },
                inputs: [`{projectRoot}/src/infrastructure/db/prisma/schema.prisma`],
                cache: true
            };

            // Add prisma:migrate
            projectJson.targets['prisma:migrate'] = {
                executor: 'nx:run-commands',
                options: {
                    command: `pnpm exec prisma migrate dev --schema=apps/${app}/src/infrastructure/db/prisma/schema.prisma`,
                }
            };

            fs.writeFileSync(projectJsonPath, JSON.stringify(projectJson, null, 2));
            console.log('  Updated project.json for ' + app);

        } catch (e) {
            console.error('  Failed to update project.json for ' + app, e);
        }

        // 2. Run Generation Immediately (Bypassing Nx for reliability now)
        if (fs.existsSync(schemaPath)) {
            console.log('  Generating Prisma Client for ' + app + '...');
            try {
                // Using pnpm exec prisma directly
                execSync(`pnpm exec prisma generate --schema=${schemaPath}`, {
                    stdio: 'inherit',
                    env: { ...process.env, FORCE_COLOR: '1' }
                });
            } catch (e) {
                console.error('  Failed to generate client for ' + app);
            }
        }
    }

    console.log('Done.');
}

main();
