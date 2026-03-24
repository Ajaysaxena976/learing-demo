const { Client } = require('pg');
const fs = require('fs');
const path = require('path');
const dotenv = require('dotenv');

// Load env from admin-accounts if available, else default
const envPath = path.join(__dirname, '../apps/admin-accounts/.env');
if (fs.existsSync(envPath)) {
    console.log(`Loading env from ${envPath}`);
    dotenv.config({ path: envPath });
} else {
    console.log('No .env found at ' + envPath);
}

const config = {
    user: process.env.DB_USER || 'admin',
    password: process.env.DB_PASSWORD || 'password',
    host: process.env.DB_HOST || 'localhost',
    port: parseInt(process.env.DB_PORT || '5432'),
    database: process.env.DB_NAME || 'magnum',
    connectionTimeoutMillis: 5000,
};

console.log('Connecting with config:', { ...config, password: '****' });

const client = new Client(config);

(async () => {
    try {
        await client.connect();
        console.log('Successfully connected to the database!');
        const res = await client.query('SELECT NOW()');
        console.log('Current DB Time:', res.rows[0].now);
        await client.end();
        process.exit(0);
    } catch (err) {
        console.error('Connection failed:', err);
        process.exit(1);
    }
})();
