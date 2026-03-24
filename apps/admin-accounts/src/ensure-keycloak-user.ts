import { KeycloakAuthService } from '@platform/auth';
import { env } from './config/env';
import * as dotenv from 'dotenv';
import * as path from 'path';

// Force load env
dotenv.config({ path: path.join(__dirname, '../.env') });

const authService = new KeycloakAuthService({
    baseUrl: env.keycloak.baseUrl,
    realm: env.keycloak.realm,
    clientId: env.keycloak.clientId,
    clientSecret: env.keycloak.clientSecret,
    adminUsername: process.env.KEYCLOAK_ADMIN_USER || 'admin',
    adminPassword: process.env.KEYCLOAK_ADMIN_PASSWORD || 'admin'
});

async function main() {
    const email = 'superadmin@yopmail.com';
    const password = 'SuperAdmin@123';

    console.log(`🚀 Ensuring user ${email} exists in Keycloak...`);
    console.log(`Keycloak Base: ${env.keycloak.baseUrl}`);
    console.log(`Realm: ${env.keycloak.realm}`);

    try {
        await authService.register({
            email,
            password,
            name: 'Super Admin',
            role: 'SuperAdmin'
        });
        console.log(`✅ User ${email} created successfully in Keycloak.`);
    } catch (e: any) {
        if (e.message.includes('409') || e.message.toLowerCase().includes('already exists') || e.message.includes('User exists')) {
            console.log(`ℹ️ User ${email} already exists in Keycloak. Forcing password reset to ${password}...`);
            await resetPassword(email, password);
        } else {
            console.error(`❌ Failed to register user: ${e.message}`);
            process.exit(1);
        }
    }
}

async function resetPassword(email: string, password: string) {
    // Basic password reset logic using fetch (similar to fix-superadmin.ts but using KeycloakAuthService context)
    try {
        // 1. Get Admin Token
        const adminTokenUrl = `${env.keycloak.baseUrl}/realms/master/protocol/openid-connect/token`;
        const params = new URLSearchParams();
        params.append('grant_type', 'password');
        params.append('client_id', 'admin-cli');
        params.append('username', process.env.KEYCLOAK_ADMIN_USER || 'admin');
        params.append('password', process.env.KEYCLOAK_ADMIN_PASSWORD || 'admin');

        const tokenRes = await fetch(adminTokenUrl, {
            method: 'POST',
            headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
            body: params
        });

        if (!tokenRes.ok) throw new Error('Failed to get admin token for password reset');
        const { access_token: adminToken } = await tokenRes.json();

        // 2. Find User ID
        const searchUrl = `${env.keycloak.baseUrl}/admin/realms/${env.keycloak.realm}/users?email=${email}`;
        const searchRes = await fetch(searchUrl, {
            headers: { 'Authorization': `Bearer ${adminToken}` }
        });
        const users = await searchRes.json();
        if (users.length === 0) throw new Error('User not found after registration attempt');
        const userId = users[0].id;

        // 3. Reset
        const resetUrl = `${env.keycloak.baseUrl}/admin/realms/${env.keycloak.realm}/users/${userId}/reset-password`;
        const resetRes = await fetch(resetUrl, {
            method: 'PUT',
            headers: {
                'Authorization': `Bearer ${adminToken}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                type: 'password',
                value: password,
                temporary: false
            })
        });

        if (!resetRes.ok) throw new Error(`Reset failed: ${await resetRes.text()}`);
        console.log(`✅ Password for ${email} has been reset to ${password}.`);
    } catch (e: any) {
        console.error(`❌ Password reset failed: ${e.message}`);
    }
}

main()
    .catch(e => {
        console.error('FATAL:', e);
        process.exit(1);
    });
