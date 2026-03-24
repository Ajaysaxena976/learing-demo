const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

// Configuration
const SEARCH_DIR = 'apps';
const MIGRATION_NAME = '20260219000000_init';
const IGNORE_PATTERNS = ['generated', 'node_modules'];

// Parse arguments
const args = process.argv.slice(2);
let specificSchema = null;
args.forEach(arg => {
    if (arg.startsWith('--schema=')) {
        specificSchema = arg.split('=')[1];
    }
});

/**
 * Recursively find all schema.prisma files
 */
function findSchemas(dir, list = []) {
    if (!fs.existsSync(dir)) return list;

    const files = fs.readdirSync(dir);
    for (const file of files) {
        const filePath = path.join(dir, file);
        const stat = fs.statSync(filePath);

        if (stat.isDirectory()) {
            if (!IGNORE_PATTERNS.includes(file)) {
                findSchemas(filePath, list);
            }
        } else if (file === 'schema.prisma') {
            list.push(filePath);
        }
    }
    return list;
}

/**
 * Simple .env parser
 */
function parseEnv(envPath) {
    if (!fs.existsSync(envPath)) return {};
    const content = fs.readFileSync(envPath, 'utf-8');
    const env = {};
    content.split('\n').forEach(line => {
        const trimmed = line.trim();
        if (trimmed && !trimmed.startsWith('#')) {
            const [key, ...parts] = trimmed.split('=');
            if (key && parts.length > 0) {
                let val = parts.join('=').trim();
                if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
                    val = val.slice(1, -1);
                }
                env[key.trim()] = val;
            }
        }
    });
    return env;
}

function processSchema(schemaPath) {
    const fullSchemaPath = path.resolve(schemaPath);
    const schemaDir = path.dirname(fullSchemaPath);

    // Attempt to find the nearest .env file
    let envPath = null;
    let currentDir = schemaDir;
    for (let i = 0; i < 5; i++) {
        const potential = path.join(currentDir, '.env');
        if (fs.existsSync(potential)) {
            envPath = potential;
            break;
        }
        currentDir = path.dirname(currentDir);
    }

    const appEnv = envPath ? parseEnv(envPath) : {};
    const executionEnv = { ...process.env, ...appEnv };

    if (!executionEnv.DATABASE_URL) {
        if (!process.env.DATABASE_URL) {
            // Silently fail/warn if we are running broadly, but maybe error if specific?
            // console.warn(`  ⚠️  No DATABASE_URL found for ${schemaPath}. Skipping sync...`);
            return;
        }
    }

    const migrationDir = path.join(schemaDir, 'migrations', MIGRATION_NAME);
    const migrationFile = path.join(migrationDir, 'migration.sql');

    // Only log if explicit or creating new files to keep noise down during `serve`
    if (!fs.existsSync(migrationFile) || specificSchema) {
        console.log(`Checking baseline for: ${schemaPath}`);
    }

    // 1. Generate Migration File if missing
    if (!fs.existsSync(migrationFile)) {
        console.log(`  📝 Baseline migration missing. Generating...`);
        fs.mkdirSync(migrationDir, { recursive: true });
        try {
            execSync(`npx prisma migrate diff --from-empty --to-schema-datamodel "${fullSchemaPath}" --script > "${migrationFile}"`, {
                shell: true,
                stdio: 'inherit', // Show generic output
                env: executionEnv
            });
        } catch (e) {
            console.error(`  ❌ Failed to generate migration:`, e.message);
        }
    }

    // 2. Resolve against Database (Always try to resolve to catch "not recorded" state)
    try {
        execSync(`npx prisma migrate resolve --applied ${MIGRATION_NAME} --schema="${fullSchemaPath}"`, {
            stdio: 'pipe', // Suppress unless error
            env: executionEnv
        });
        // console.log(`  ✅ Synced.`);
    } catch (e) {
        const output = e.stderr?.toString() || e.message;
        if (!output.includes('P3017') && !output.includes('already recorded')) {
            // Only log real errors
            console.warn(`  ⚠️  Sync Warning: ${output.split('\n')[0]}`);
        }
    }
}

// MAIN EXECUTION
if (specificSchema) {
    processSchema(specificSchema);
} else {
    console.log('🔍 Scanning for Prisma schemas...');
    const schemas = findSchemas(SEARCH_DIR);
    console.log(`✅ Found ${schemas.length} schemas.`);
    schemas.forEach(s => processSchema(s));
    console.log(`🎉 Done.`);
}
