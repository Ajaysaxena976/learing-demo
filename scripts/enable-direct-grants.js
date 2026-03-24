// Native fetch used

// Config matching .env
const config = {
    baseUrl: 'http://localhost:8080',
    realm: 'magnum',
    adminUsername: 'admin',
    adminPassword: 'admin',
    clientId: 'admin-app'
};

async function updateClient() {
    try {
        // 1. Get Admin Token
        const tokenUrl = `${config.baseUrl}/realms/master/protocol/openid-connect/token`;
        const params = new URLSearchParams();
        params.append('grant_type', 'password');
        params.append('client_id', 'admin-cli');
        params.append('username', config.adminUsername);
        params.append('password', config.adminPassword);

        const tokenRes = await fetch(tokenUrl, { method: 'POST', body: params });
        if (!tokenRes.ok) {
            console.error('Failed to get admin token:', await tokenRes.text());
            return;
        }

        const token = (await tokenRes.json()).access_token;
        console.log('Admin token obtained');

        // 2. Find Client UUID
        const findUrl = `${config.baseUrl}/admin/realms/${config.realm}/clients?clientId=${config.clientId}`;
        const findRes = await fetch(findUrl, { headers: { 'Authorization': `Bearer ${token}` } });
        const clients = await findRes.json();

        if (clients.length === 0) {
            console.error(`Client ${config.clientId} not found.`);
            return;
        }

        const client = clients[0];
        console.log(`Checking client ${config.clientId} (ID: ${client.id})...`);
        console.log(`Current Direct Access Grants: ${client.directAccessGrantsEnabled}`);

        // 3. Update Client if needed
        if (!client.directAccessGrantsEnabled) {
            const updateUrl = `${config.baseUrl}/admin/realms/${config.realm}/clients/${client.id}`;
            const updateRes = await fetch(updateUrl, {
                method: 'PUT',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    ...client,
                    directAccessGrantsEnabled: true
                })
            });

            if (updateRes.ok) {
                console.log('✅ Successfully ENABLED Direct Access Grants for admin-app.');
            } else {
                console.error('Failed to update client:', await updateRes.text());
            }
        } else {
            console.log('✅ Direct Access Grants already enabled.');
        }

    } catch (e) {
        console.error(e);
    }
}

updateClient();
