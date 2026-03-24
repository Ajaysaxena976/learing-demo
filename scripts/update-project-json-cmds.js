const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

// Script to modify all project.json files to depend on 'db:baseline' check
function findProjectJsons(dir, list = []) {
    if (!fs.existsSync(dir)) return list;

    const files = fs.readdirSync(dir);
    for (const file of files) {
        const filePath = path.join(dir, file);
        const stat = fs.statSync(filePath);

        if (stat.isDirectory()) {
            if (file !== 'node_modules' && file !== 'generated') {
                findProjectJsons(filePath, list);
            }
        } else if (file === 'project.json') {
            list.push(filePath);
        }
    }
    return list;
}

const projects = findProjectJsons('apps');
let modifiedCount = 0;

projects.forEach(projectPath => {
    const content = fs.readFileSync(projectPath, 'utf-8');
    const project = JSON.parse(content);
    let changed = false;

    if (project.targets && project.targets['prisma:deploy']) {
        const deployTarget = project.targets['prisma:deploy'];

        // We want to prepend the baseline check
        // Original: "pnpm exec prisma migrate deploy --schema=..."
        // New: "node scripts/baseline-databases.js --schema=... && pnpm exec prisma migrate deploy ..."

        if (deployTarget.executor === 'nx:run-commands' && deployTarget.options && deployTarget.options.command) {
            const originalCmd = deployTarget.options.command;

            if (!originalCmd.includes('scripts/baseline-databases.js')) {
                // Extract schema path if present
                const match = originalCmd.match(/--schema=([^ ]+)/);
                if (match) {
                    const schemaPath = match[1];
                    const newCmd = `node scripts/baseline-databases.js --schema=${schemaPath} && ${originalCmd}`;

                    deployTarget.options.command = newCmd;
                    changed = true;
                    console.log(`✅ Modified ${projectPath} (deploy target)`);
                }
            }
        }
    }

    if (changed) {
        fs.writeFileSync(projectPath, JSON.stringify(project, null, 2));
        modifiedCount++;
    }
});

console.log(`\nProcess completed. Modified ${modifiedCount} project.json files.`);
