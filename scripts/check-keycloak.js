// Native fetch used
process.env.NODE_TLS_REJECT_UNAUTHORIZED = '0';

// Config
const config = {
    baseUrl: 'https://keycloak.magnummeta.xyz',
    realm: 'magnum',
    clientId: 'user-app',
    adminUsername: 'admin',
    adminPassword: 'admin'
};

async function check() {
    try {
        console.log(`Connecting to ${config.baseUrl}...`);

        // 1. Get Admin Token (Try 'master' realm first, then 'magnum')
        let token = null;
        try {
            console.log("Attempting auth on realm 'master'...");
            token = await getAdminToken('master');
            console.log("Success on 'master' realm.");
        } catch (e) {
            console.log("Failed on 'master', trying 'magnum'...");
            token = await getAdminToken('magnum');
            console.log("Success on 'magnum' realm.");
        }

        // 2. Find Client
        console.log(`Searching for client '${config.clientId}' in realm '${config.realm}'...`);
        const clientsUrl = `${config.baseUrl}/admin/realms/${config.realm}/clients?clientId=${config.clientId}`;
        const clientsRes = await fetch(clientsUrl, {
            headers: { 'Authorization': `Bearer ${token}` }
        });

        if (!clientsRes.ok) throw new Error(`Failed to list clients: ${await clientsRes.text()}`);
        const clients = await clientsRes.json();

        if (clients.length === 0) {
            console.error(`Client '${config.clientId}' NOT FOUND.`);
            return;
        }

        const client = clients[0];
        console.log(`Found client [${client.id}]. Direct Access Grants: ${client.directAccessGrantsEnabled}`);

        if (client.directAccessGrantsEnabled) {
            console.log("✅ Direct Access Grants already enabled.");
            return;
        }

        // 3. Update Client
        console.log("Enabling Direct Access Grants...");
        const updateUrl = `${config.baseUrl}/admin/realms/${config.realm}/clients/${client.id}`;

        // We only send the field we want to update? 
        // Keycloak admin API usually requires the full representation or at least what we have + change.
        // Let's modify the object we got.
        client.directAccessGrantsEnabled = true;

        const updateRes = await fetch(updateUrl, {
            method: 'PUT',
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(client)
        });

        if (!updateRes.ok) {
            throw new Error(`Failed to update client: ${await updateRes.text()}`);
        }

        console.log("✅ Client updated successfully! Direct Access Grants enabled.");

    } catch (e) {
        console.error("❌ Error:", e.message);
    }
}

async function getAdminToken(realm) {
    const tokenUrl = `${config.baseUrl}/realms/${realm}/protocol/openid-connect/token`;
    const params = new URLSearchParams();
    params.append('grant_type', 'password');
    params.append('client_id', 'admin-cli');
    params.append('username', config.adminUsername);
    params.append('password', config.adminPassword);

    const res = await fetch(tokenUrl, { method: 'POST', body: params });
    if (!res.ok) throw new Error(await res.text());
    return (await res.json()).access_token;
}

check();
