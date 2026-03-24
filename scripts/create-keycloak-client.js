// Native fetch used

// Config matching .env
const config = {
    baseUrl: 'http://localhost:8080',
    realm: 'magnum',
    adminUsername: 'admin',
    adminPassword: 'admin',
    clientId: 'accounts-service'
};

async function createClient() {
    try {
        // 1. Get Admin Token
        const tokenUrl = `${config.baseUrl}/realms/master/protocol/openid-connect/token`;
        const params = new URLSearchParams();
        params.append('grant_type', 'password');
        params.append('client_id', 'admin-cli');
        params.append('username', config.adminUsername);
        params.append('password', config.adminPassword);

        const tokenRes = await fetch(tokenUrl, {
            method: 'POST',
            body: params
        });

        if (!tokenRes.ok) {
            console.error('Failed to get admin token:', await tokenRes.text());
            return;
        }

        const token = (await tokenRes.json()).access_token;
        console.log('Admin token obtained');

        // 2. Create Client
        const createUrl = `${config.baseUrl}/admin/realms/${config.realm}/clients`;
        const clientData = {
            clientId: config.clientId,
            enabled: true,
            publicClient: true, // No secret needed
            directAccessGrantsEnabled: true, // For password login
            standardFlowEnabled: true,
            implicitFlowEnabled: false,
            serviceAccountsEnabled: false, // Requires confidential
            redirectUris: ['http://localhost:3000/*', 'http://localhost:3001/*', 'http://localhost:3005/*'],
            webOrigins: ['*']
        };

        const createRes = await fetch(createUrl, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(clientData)
        });

        if (createRes.status === 201) {
            console.log(`Client ${config.clientId} created successfully.`);
        } else if (createRes.status === 409) {
            console.log(`Client ${config.clientId} already exists (Conflict).`);
        } else {
            console.error('Failed to create client:', await createRes.text());
        }

    } catch (e) {
        console.error(e);
    }
}

createClient();
