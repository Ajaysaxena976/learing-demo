import * as fs from 'fs';
import * as path from 'path';

const appsDir = path.join(process.cwd(), 'apps');
const libsDir = path.join(process.cwd(), 'libs');

const serviceApps = [
    'accounts', 'admin', 'admin-accounts', 'admin-wallet', 'courses',
    'decentralized-learning', 'depin-backend', 'engine', 'master-learning',
    'notification', 'private-dec', 'public-dec', 'reports', 'wallet'
];

function updateProjectTags(projectPath: string, tags: string[]) {
    if (!fs.existsSync(projectPath)) return;
    const project = JSON.parse(fs.readFileSync(projectPath, 'utf-8'));
    project.tags = tags;
    fs.writeFileSync(projectPath, JSON.stringify(project, null, 2));
    console.log(`Updated tags for ${project.name || path.basename(path.dirname(projectPath))}: ${tags.join(', ')}`);
}

async function main() {
    // 1. Tag Apps
    serviceApps.forEach(app => {
        updateProjectTags(path.join(appsDir, app, 'project.json'), ['type:service', 'layer:application']);
    });

    updateProjectTags(path.join(appsDir, 'gateway', 'project.json'), ['type:gateway', 'layer:api']);
    updateProjectTags(path.join(appsDir, 'dr-projection-service', 'project.json'), ['type:service', 'layer:projections']);

    // 2. Tag Libs
    if (fs.existsSync(libsDir)) {
        const libs = fs.readdirSync(libsDir).filter(f => fs.statSync(path.join(libsDir, f)).isDirectory());
        libs.forEach(lib => {
            const libProjectJson = path.join(libsDir, lib, 'project.json');
            // Default shelf-level libs to shared
            updateProjectTags(libProjectJson, ['scope:shared', 'layer:shared']);
        });
    }
}

main();
