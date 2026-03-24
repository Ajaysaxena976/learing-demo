
export interface AuthConfig {
    baseUrl: string;
    realm: string;
    clientId: string;
    clientSecret?: string;
    adminUsername?: string;
    adminPassword?: string;
}

import { UnauthorizedError } from '@platform/observability';

export class KeycloakAuthService {
    private cachedAdminToken: string | null = null;
    private tokenExpiryTime: number = 0;

    constructor(private readonly config: AuthConfig) { }

    /**
     * Authenticate a user and return tokens
     */
    async login(email: string, password: string): Promise<any> {
        const url = `${this.config.baseUrl}/realms/${this.config.realm}/protocol/openid-connect/token`;

        const params = new URLSearchParams();
        params.append('grant_type', 'password');
        params.append('client_id', this.config.clientId);
        if (this.config.clientSecret) {
            params.append('client_secret', this.config.clientSecret);
        }
        params.append('username', email);
        params.append('password', password);
        params.append('scope', 'openid profile email');

        const response = await fetch(url, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/x-www-form-urlencoded'
            },
            body: params
        });

        if (!response.ok) {
            const error = await response.json();
            if (response.status === 401) {
                throw new UnauthorizedError('Invalid email or password');
            }
            throw new Error(error.error_description || 'Authentication failed');
        }

        return await response.json();
    }

    /**
     * Authenticate a user using Token Exchange (Passwordless)
     */
    /**
     * Authenticate a user by temporarily setting a password (Admin Impersonation)
     * This avoids complex Token Exchange permissions issues.
     */
    async exchangeToken(username: string, userId?: string): Promise<any> {
        // Warning: This fetchUserId call below is risky if the user was JUST created.
        // It's better if the caller passes the userId if known.
        // For existing users login, this search is fine.
        const adminToken = await this.getAdminToken();

        if (!userId) {
            userId = await this.fetchUserId(username, adminToken);
        }

        // 1. Set a temporary random password
        const tempPassword = `temp-${Date.now()}-${Math.random().toString(36).substring(7)}`;
        await this.setUserPassword(userId, tempPassword, adminToken);

        // 2. Login as the user with this password
        const tokens = await this.login(username, tempPassword);

        // 3. (Optional) Reset password or leave it as is since Web3 users don't use passwords
        // We leave it because they never login w/ password manually anyway.

        return tokens;
    }

    /**
     * Set a user's password using the Admin API
     */
    private async setUserPassword(userId: string, password: string, adminToken: string): Promise<void> {
        const url = `${this.config.baseUrl}/admin/realms/${this.config.realm}/users/${userId}/reset-password`;
        const response = await fetch(url, {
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

        if (!response.ok) {
            throw new Error(`Failed to set user password: ${response.statusText}`);
        }
    }

    /**
     * Register a new user in Keycloak with Role and Attributes
     */
    async register(user: {
        email: string;
        name: string;
        password: string;
        role: string;
        phone?: string;
        attributes?: Record<string, string>
    }): Promise<void> {
        const adminToken = await this.getAdminToken();

        // 1. Create User
        const url = `${this.config.baseUrl}/admin/realms/${this.config.realm}/users`;
        const userPayload: any = {
            username: user.email,
            email: user.email,
            firstName: user.name.split(' ')[0],
            lastName: user.name.split(' ').slice(1).join(' '),
            enabled: true,
            credentials: [{
                type: 'password',
                value: user.password,
                temporary: false
            }]
        };

        userPayload.attributes = { ...user.attributes };
        if (user.phone) {
            userPayload.attributes.phone = [user.phone];
        }

        const response = await fetch(url, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${adminToken}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(userPayload)
        });

        if (!response.ok) {
            const error = await response.text();
            throw new Error(`Registration failed: ${error}`);
        }

        // 2. Fetch User ID
        const userId = await this.fetchUserId(user.email, adminToken);

        // 3. Assign Role (Auto-create if missing)
        const roleObj = await this.getOrCreateRole(user.role, adminToken);
        if (roleObj) {
            await this.assignRoleToUser(userId, roleObj, adminToken, user.email);
        }
    }

    /**
     * Update an existing user's password and assign them a specific role (e.g., when upgrading a user to a validator)
     */
    async updateUserCredentialsAndRole(email: string, newPassword: string, roleName: string): Promise<void> {
        const adminToken = await this.getAdminToken();
        const userId = await this.fetchUserId(email, adminToken);

        // 1. Update password
        await this.setUserPassword(userId, newPassword, adminToken);

        // 2. Assign the new role if it exists
        const roleObj = await this.getOrCreateRole(roleName, adminToken);
        if (roleObj) {
            await this.assignRoleToUser(userId, roleObj, adminToken, email);
        }
    }

    /**
     * Register a new Web3 user in Keycloak without a password
     */
    async registerWeb3(user: {
        walletAddress: string;
        email: string;
        name: string;
        role: string;
        attributes?: Record<string, string>
    }): Promise<string> {
        const adminToken = await this.getAdminToken();

        // 1. Create User (No credentials assigned)
        const url = `${this.config.baseUrl}/admin/realms/${this.config.realm}/users`;
        const userPayload: any = {
            username: user.walletAddress,
            email: user.email,
            firstName: user.name.split(' ')[0],
            lastName: user.name.split(' ').slice(1).join(' '),
            enabled: true,
            emailVerified: true,
            attributes: {
                ...user.attributes,
                isWeb3: ['true'],
                walletAddress: [user.walletAddress]
            }
        };

        const response = await fetch(url, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${adminToken}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(userPayload)
        });

        if (!response.ok) {
            const error = await response.text();
            throw new Error(`Web3 Registration failed: ${error}`);
        }

        // 2. Fetch User ID directly from Location header to avoid lookup race conditions
        const locationHeader = response.headers.get('Location');
        let userId: string;

        if (locationHeader) {
            // format: .../users/UUID
            userId = locationHeader.substring(locationHeader.lastIndexOf('/') + 1);
        } else {
            console.warn('[Keycloak] Location header missing, falling back to search.');
            userId = await this.fetchUserId(user.walletAddress, adminToken);
        }

        // 3. Assign Role (Auto-create if missing)
        const roleObj = await this.getOrCreateRole(user.role, adminToken);
        if (roleObj) {
            await this.assignRoleToUser(userId, roleObj, adminToken, user.walletAddress);
        }

        // Return the userId so the caller (exchangeToken) knows who to set a password for
        return userId;
    }

    private async fetchUserId(identifier: string, token: string): Promise<string> {
        // Strategy 1: Search by username (exact match preferred)
        let url = `${this.config.baseUrl}/admin/realms/${this.config.realm}/users?username=${identifier}`;
        let res = await fetch(url, { headers: { 'Authorization': `Bearer ${token}` } });

        let users = await res.json();
        let user = users.find((u: any) =>
            u.username.toLowerCase() === identifier.toLowerCase()
        );

        // Strategy 2: Search by email if username fetch failed
        if (!user && identifier.includes('@')) {
            url = `${this.config.baseUrl}/admin/realms/${this.config.realm}/users?email=${identifier}`;
            res = await fetch(url, { headers: { 'Authorization': `Bearer ${token}` } });
            users = await res.json();
            user = users.find((u: any) => u.email.toLowerCase() === identifier.toLowerCase());
        }

        // Strategy 3: General search (fuzzy)
        if (!user) {
            console.log(`[Keycloak] Strategies 1 & 2 failed. Trying fuzzy search for: ${identifier}`);
            url = `${this.config.baseUrl}/admin/realms/${this.config.realm}/users?search=${encodeURIComponent(identifier)}`;
            res = await fetch(url, { headers: { 'Authorization': `Bearer ${token}` } });
            users = await res.json();
            user = users.find((u: any) =>
                u.username.toLowerCase() === identifier.toLowerCase() ||
                u.email?.toLowerCase() === identifier.toLowerCase()
            );
        }

        if (!user) {
            console.error(`[Keycloak] User lookup failed ALL STRATEGIES for: ${identifier}.`);
            throw new Error('User created but could not be located in Keycloak');
        }
        return user.id;
    }

    private async getOrCreateRole(roleName: string, token: string): Promise<any> {
        const roleUrl = `${this.config.baseUrl}/admin/realms/${this.config.realm}/roles/${roleName}`;

        let res = await fetch(roleUrl, {
            headers: { 'Authorization': `Bearer ${token}` }
        });

        if (res.status === 404) {
            console.log(`[Keycloak] Role '${roleName}' missing. Creating...`);
            const createRes = await fetch(`${this.config.baseUrl}/admin/realms/${this.config.realm}/roles`, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ name: roleName, description: 'Auto-created platform role' })
            });

            if (!createRes.ok) return null;

            res = await fetch(roleUrl, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
        }

        return res.ok ? await res.json() : null;
    }

    private async assignRoleToUser(userId: string, role: any, token: string, email: string): Promise<void> {
        const url = `${this.config.baseUrl}/admin/realms/${this.config.realm}/users/${userId}/role-mappings/realm`;
        const res = await fetch(url, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify([role])
        });

        if (res.ok) {
            console.log(`[Keycloak] Role '${role.name}' successfully assigned to ${email}`);
        } else {
            console.error(`[Keycloak] Failed to assign role to ${email}`);
        }
    }

    private async getAdminToken(): Promise<string> {
        const now = Date.now();
        // Return cached token if valid (with 60s buffer)
        if (this.cachedAdminToken && now < this.tokenExpiryTime - 60000) {
            return this.cachedAdminToken;
        }

        console.log('[Keycloak] Refreshing Admin Token...');
        const url = `${this.config.baseUrl}/realms/master/protocol/openid-connect/token`;
        const params = new URLSearchParams();
        params.append('grant_type', 'password');
        params.append('client_id', 'admin-cli');
        params.append('username', this.config.adminUsername || 'admin');
        params.append('password', this.config.adminPassword || 'admin');

        const response = await fetch(url, {
            method: 'POST',
            headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
            body: params
        });

        if (!response.ok) throw new Error('Critical: Failed to obtain Keycloak Admin Token');

        const data = await response.json();
        this.cachedAdminToken = data.access_token;
        // Basic calculation of expiry based on expiresIn (standard is 60s - 300s for admin)
        this.tokenExpiryTime = now + (data.expires_in * 1000);

        return this.cachedAdminToken!;
    }
}
