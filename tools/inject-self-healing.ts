
import * as fs from 'fs';
import { globSync } from 'glob';

const files = globSync('apps/**/src/bootstrap.ts');
const SELF_HEALING_IMPORT = "import { registerHealthRoutes } from '@platform/self-healing';";

files.forEach(file => {
    if (file.includes('dr-projection-service')) return;

    let content = fs.readFileSync(file, 'utf-8');
    let changed = false;

    // 1. Add Import
    if (!content.includes('@platform/self-healing')) {
        const lines = content.split('\n');
        let lastImportIdx = -1;
        for (let i = 0; i < lines.length; i++) {
            if (lines[i].trim().startsWith('import ')) lastImportIdx = i;
        }
        if (lastImportIdx !== -1) {
            lines.splice(lastImportIdx + 1, 0, SELF_HEALING_IMPORT);
            content = lines.join('\n');
        } else {
            content = SELF_HEALING_IMPORT + '\n' + content;
        }
        changed = true;
    }

    // 2. Inject registerHealthRoutes(app)
    // We look for where app is created: const app = createApp(); or const app = express();
    // And we look for where /health or /ready might be defined to remove them or just append.

    // Replace old /ready endpoint with new registration if possible, or just add new one.
    // The prompt says "Modify bootstrap.ts".

    if (!content.includes('registerHealthRoutes(app)')) {
        const appCreationRegex = /(const\s+app\s*=\s*(createApp\(\)|express\(\));)/;
        if (content.match(appCreationRegex)) {
            content = content.replace(appCreationRegex, '$1\n        registerHealthRoutes(app);');
            changed = true;
        } else {
            console.warn(`[Inject Self-Healing] Could not find app creation in ${file}`);
        }
    }

    // 3. Cleanup old health checks (optional/heuristic)
    // We won't aggressively delete code to avoid breaking custom logic, 
    // but we can comment out valid 'app.get("/ready")' if we find it blocks ours?
    // Actually express allows multiple routes. Ours is /health/ready, theirs is /ready. No conflict.

    if (changed) {
        fs.writeFileSync(file, content, 'utf-8');
        console.log(`[Inject Self-Healing] Updated ${file}`);
    }
});
