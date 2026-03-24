import { PrismaClient } from './infrastructure/db/prisma/generated';
import { KeycloakAuthService } from '@platform/auth';
import { env } from './config/env';
import * as dotenv from 'dotenv';
import * as path from 'path';

// Force load env
dotenv.config({ path: path.join(__dirname, '../.env') });

const SUPER_ADMIN_EMAIL = 'superadmin@magnum.com';
const SUPER_ADMIN_PASSWORD = 'SuperPassword123!';

async function main() {
    console.log('🚀 Starting Super Admin FIX Script...');

    // Config Debug
    console.log('Keycloak Base:', env.keycloak.baseUrl);

    // 1. Get Admin Token
    const adminTokenUrl = `${env.keycloak.baseUrl}/realms/master/protocol/openid-connect/token`;
    const params = new URLSearchParams();
    params.append('grant_type', 'password');
    params.append('client_id', 'admin-cli');
    params.append('username', env.keycloak.adminUsername || 'admin');
    params.append('password', env.keycloak.adminPassword || 'admin');

    console.log('Getting Admin Token...');
    const tokenRes = await fetch(adminTokenUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: params
    });

    if (!tokenRes.ok) {
        throw new Error(`Failed to get admin token: ${await tokenRes.text()}`);
    }
    const tokenData = await tokenRes.json();
    const adminToken = tokenData.access_token;
    console.log('✅ Admin Token Obtained');

    // 2. Find User
    console.log(`Searching for user: ${SUPER_ADMIN_EMAIL}`);
    const searchUrl = `${env.keycloak.baseUrl}/admin/realms/${env.keycloak.realm}/users?email=${SUPER_ADMIN_EMAIL}`;
    const searchRes = await fetch(searchUrl, {
        headers: { 'Authorization': `Bearer ${adminToken}` }
    });

    if (!searchRes.ok) {
        throw new Error(`Failed to search user: ${await searchRes.text()}`);
    }

    const users = await searchRes.json();
    if (users.length === 0) {
        console.error('❌ User not found in Keycloak! Please run create-superadmin.ts instead.');
        process.exit(1);
    }

    const user = users[0];
    console.log(`Found User ID: ${user.id}`);

    // 3. Reset Password
    console.log(`Resetting password to: ${SUPER_ADMIN_PASSWORD}`);
    const resetUrl = `${env.keycloak.baseUrl}/admin/realms/${env.keycloak.realm}/users/${user.id}/reset-password`;

    const resetRes = await fetch(resetUrl, {
        method: 'PUT',
        headers: {
            'Authorization': `Bearer ${adminToken}`,
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({
            type: 'password',
            value: SUPER_ADMIN_PASSWORD,
            temporary: false
        })
    });

    if (!resetRes.ok) {
        throw new Error(`Failed to reset password: ${await resetRes.text()}`);
    }

    console.log('✅ Password Reset Successfully!');
    console.log('-------------------------------------------');
    console.log('Go ahead and login now.');
}

main()
    .catch(e => {
        console.error('FATAL ERROR:', e);
        process.exit(1);
    });
