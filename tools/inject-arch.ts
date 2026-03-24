
import * as fs from 'fs';
import * as path from 'path';
import { globSync } from 'glob';

const files = globSync('apps/**/src/bootstrap.ts');
const BOILERPLATE_IMPORT = "import { registerArchitecture } from '@platform/architecture-intelligence';";

files.forEach(file => {
    if (file.includes('dr-projection-service')) {
        console.log(`Skipping ${file}`);
        return;
    }

    let content = fs.readFileSync(file, 'utf-8');

    // 1. Add Import if missing
    if (!content.includes('@platform/architecture-intelligence')) {
        // Try to insert after the last import
        const lines = content.split('\n');
        let lastImportIdx = -1;
        for (let i = 0; i < lines.length; i++) {
            if (lines[i].trim().startsWith('import ')) {
                lastImportIdx = i;
            }
        }
        if (lastImportIdx !== -1) {
            lines.splice(lastImportIdx + 1, 0, BOILERPLATE_IMPORT);
            content = lines.join('\n');
        } else {
            content = BOILERPLATE_IMPORT + '\n' + content;
        }
    }

    // 2. Find Service Name
    // Look for new Logger('service-name') OR 'serviceName: "service-name"'
    let serviceName = 'unknown-service';
    const loggerMatch = content.match(/new Logger\(['"](.+?)['"]\)/);
    const serviceNameMatch = content.match(/serviceName:\s*['"](.+?)['"]/);

    if (loggerMatch) serviceName = loggerMatch[1];
    else if (serviceNameMatch) serviceName = serviceNameMatch[1];
    else {
        // Fallback to directory name
        const parts = file.split(path.sep).join('/').split('/');
        serviceName = parts[1]; // apps/SERVICE/src...
    }

    // 3. Inject Registration
    if (!content.includes('registerArchitecture(')) {
        // Look for `const app = createApp();` OR `const app = express();`
        // We know from master-learning it is `const app = createApp();`

        const insertionPointRegex = /const\s+app\s*=\s*(createApp\(\)|express\(\));/g;
        const match = insertionPointRegex.exec(content);

        if (match) {
            const insertionStr = match[0];
            const injection = `
        ${insertionStr}
        
        // Auto-registered Architecture Intelligence
        registerArchitecture(app, {
            serviceName: '${serviceName}',
            enabled: process.env.NODE_ENV === 'development'
        });`;

            content = content.replace(insertionStr, injection);
            fs.writeFileSync(file, content, 'utf-8');
            console.log(`Updated ${file} with service name: ${serviceName}`);
        } else {
            console.warn(`Could not find app creation in ${file}`);
        }
    } else {
        console.log(`Already registered in ${file}`);
    }
});
