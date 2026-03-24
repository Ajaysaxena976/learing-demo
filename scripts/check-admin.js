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

        const roleRes = await client.query('SELECT * FROM "roles"');
        console.log(`Found ${roleRes.rowCount} Roles:`);
        roleRes.rows.forEach(r => console.log(` - ${r.name} (${r.id})`));

        const adminRes = await client.query('SELECT * FROM "admins"');
        console.log(`Found ${adminRes.rowCount} Admins:`);
        adminRes.rows.forEach(a => console.log(` - ${a.email} (${a.id})`));

    } catch (e) {
        console.error('Error:', e);
    } finally {
        await client.end();
    }
})();
