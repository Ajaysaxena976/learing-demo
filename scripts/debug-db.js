const path = require('path');
const dotenv = require('dotenv');
const { Client } = require('pg');

// Load environment variables from apps/admin-accounts/.env
const envPath = path.join(__dirname, '../apps/admin-accounts/.env');
const result = dotenv.config({ path: envPath });

if (result.error) {
    console.error('Error loading .env file:', result.error);
    process.exit(1);
}

console.log('Loaded .env from:', envPath);
const dbUrl = process.env.DATABASE_URL;
console.log('DATABASE_URL found:', dbUrl ? dbUrl.replace(/:[^:@]*@/, ':****@') : 'UNDEFINED');
// Masking password just for safety in logs, but showing host/port/db

if (!dbUrl) {
    console.error('DATABASE_URL is missing in .env');
    process.exit(1);
}

const client = new Client({
    connectionString: dbUrl,
});

(async () => {
    try {
        console.log('Connecting to database defined in .env...');
        await client.connect();
        console.log('Connected successfully!');

        // Query Security Questions
        const questions = await client.query('SELECT count(*) FROM security_questions');
        console.log(`Security Questions Count: ${questions.rows[0].count}`);

        // Query Admins
        const admins = await client.query('SELECT count(*) FROM admins');
        console.log(`Admins Count: ${admins.rows[0].count}`);

        if (parseInt(admins.rows[0].count) > 0) {
            const adminData = await client.query('SELECT email, "role_id" FROM admins LIMIT 5');
            console.log('First 5 Admins:', adminData.rows);
        }

    } catch (err) {
        console.error('Database connection error:', err);
    } finally {
        await client.end();
    }
})();
