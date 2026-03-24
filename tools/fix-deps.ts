
import * as fs from 'fs';
import { globSync } from 'glob';

const files = globSync('apps/*/package.json');

files.forEach(file => {
    let content = fs.readFileSync(file, 'utf8');
    let changed = false;

    const replacements = [
        { from: /"@magnum\/types": "\*"/g, to: '"@magnum/types": "workspace:*"' },
        { from: /"@magnum\/kafka": "\*"/g, to: '"@magnum/kafka": "workspace:*"' },
        { from: /"@magnum\/nats": "\*"/g, to: '"@magnum/nats": "workspace:*"' },
        { from: /"@magnum\/observability": "\*"/g, to: '"@magnum/observability": "workspace:*"' },
        { from: /"@magnum\/auth": "\*"/g, to: '"@magnum/auth": "workspace:*"' },
        { from: /"@magnum\/config": "\*"/g, to: '"@magnum/config": "workspace:*"' },
        { from: /"@magnum\/bootstrap": "\*"/g, to: '"@magnum/bootstrap": "workspace:*"' }
    ];

    replacements.forEach(rep => {
        if (content.match(rep.from)) {
            content = content.replace(rep.from, rep.to);
            changed = true;
        }
    });

    if (changed) {
        console.log(`Fixing ${file}`);
        fs.writeFileSync(file, content);
    }
});
