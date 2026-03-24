import * as fs from 'fs';
import * as path from 'path';

const appsDir = path.join(process.cwd(), 'apps');
const apps = fs.readdirSync(appsDir);

const frontFacing = ['accounts', 'admin-accounts', 'admin', 'master-learning', 'gateway'];

apps.forEach(app => {
    const projectJsonPath = path.join(appsDir, app, 'project.json');
    if (fs.existsSync(projectJsonPath)) {
        const projectJson = JSON.parse(fs.readFileSync(projectJsonPath, 'utf8'));
        const visibility = frontFacing.includes(app) ? 'public' : 'private';

        projectJson.tags = projectJson.tags || [];
        // Remove old visibility tags if any
        projectJson.tags = projectJson.tags.filter((t: string) => !t.startsWith('visibility:'));
        projectJson.tags.push(`visibility:${visibility}`);

        fs.writeFileSync(projectJsonPath, JSON.stringify(projectJson, null, 2));
        console.log(`Tagged ${app} as visibility:${visibility}`);
    }
});
