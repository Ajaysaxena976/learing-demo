const { Client } = require('pg');

const config = {
    user: 'admin',
    password: 'password',
    host: 'localhost',
    port: 5432,
    database: 'magnum',
};

const client = new Client(config);

(async () => {
    try {
        await client.connect();
        console.log('Connected to DB');

        const res = await client.query('SELECT * FROM "security_questions"');
        console.log(`Found ${res.rowCount} security questions.`);

        if (res.rowCount === 0) {
            console.log('Seeding security questions...');
            const query = `
                INSERT INTO "security_questions" (id, question, answer, "created_at") VALUES
                (gen_random_uuid(), 'What is your pet name?', 'fluffy', NOW()),
                (gen_random_uuid(), 'What is your city of birth?', 'new york', NOW())
            `;
            await client.query(query);
            console.log('Seeded successfully.');
        } else {
            console.log('Questions:', res.rows);
        }

    } catch (e) {
        console.error('Error:', e);
    } finally {
        await client.end();
    }
})();
