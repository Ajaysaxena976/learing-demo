const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');
const net = require('net');
const dotenv = require('dotenv');

// @ts-ignore
async function checkPort(port, host = 'localhost') {
    // @ts-ignore
    return new Promise((resolve, reject) => {
        const socket = new net.Socket();

        socket.setTimeout(2000); // 2s timeout

        socket.on('connect', () => {
            socket.destroy();
            resolve(true);
        });

        socket.on('timeout', () => {
            socket.destroy();
            resolve(false);
        });

        // @ts-ignore
        socket.on('error', (err) => {
            socket.destroy();
            resolve(false);
        });

        socket.connect(port, host);
    });
}

async function waitForDb() {
    process.stdout.write("Waiting for Database (localhost:5440) to be ready...");
    let retries = 30;
    while (retries > 0) {
        const isOpen = await checkPort(5440);
        if (isOpen) {
            console.log("\nDatabase is ready!");
            return true;
        }
        await new Promise(r => setTimeout(r, 2000));
        process.stdout.write(".");
        retries--;
    }
    console.error("\nDatabase did not become ready in time.");
    return false;
}



function getDatabaseUrl(appPath) {
    const envPath = path.join(appPath, '.env');
    if (fs.existsSync(envPath)) {
        try {
            const envConfig = dotenv.parse(fs.readFileSync(envPath));
            if (envConfig.DATABASE_URL) {
                return envConfig.DATABASE_URL;
            }
        } catch (error) {
            console.warn(`Warning: Could not parse .env file at ${envPath}`);
        }
    }
    // Default fallback
    return "postgresql://admin:password@127.0.0.1:5432/magnum?schema=public";
}

async function main() {
    if (!await waitForDb()) {
        process.exit(1);
    }

    const appsDir = path.join(__dirname, '../apps');
    if (!fs.existsSync(appsDir)) {
        console.error("Apps directory not found in " + appsDir);
        process.exit(1);
    }

    const apps = fs.readdirSync(appsDir, { withFileTypes: true })
        .filter(dirent => dirent.isDirectory())
        .map(dirent => dirent.name);

    for (const app of apps) {
        const appPath = path.join(appsDir, app);
        const schemaPath = path.join(appPath, 'src/infrastructure/db/prisma/schema.prisma');

        if (fs.existsSync(schemaPath)) {
            console.log("--------------------------------------------------");
            console.log(`Initializing Schema for: ${app}`);

            const dbUrl = getDatabaseUrl(appPath);

            // Set env var for this process execution
            const env = { ...process.env, DATABASE_URL: dbUrl };

            try {
                // Determine npx command based on OS (windows uses npx.cmd usually, but node handles shell)
                const cmd = `npx prisma db push --schema="${schemaPath}" --skip-generate`;
                execSync(cmd, { env: { ...process.env, ...env }, stdio: 'inherit' });
            } catch (error) {
                console.error(`Failed to push schema for ${app}.`);
                // Don't exit process, try other apps
            }
        }
    }
    console.log("--------------------------------------------------");
    console.log("✅ Database Initialization Complete");
}

main();
