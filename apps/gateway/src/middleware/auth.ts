import { createAuthMiddleware } from '@magnum/auth';
import { env } from '../config/env';

const introspectionUrl = `${env.keycloak.baseUrl}/realms/${env.keycloak.realm}/protocol/openid-connect/token/introspect`;

const commonOptions = {
    introspectionUrl,
    clientId: env.keycloak.user.clientId,
    clientSecret: env.keycloak.user.clientSecret,
};

export const studentAuthMiddleware = createAuthMiddleware({ ...commonOptions, allowedRoles: ['Student'] });
export const teacherAuthMiddleware = createAuthMiddleware({ ...commonOptions, allowedRoles: ['Teacher'] });
export const instituteAuthMiddleware = createAuthMiddleware({ ...commonOptions, allowedRoles: ['Institute'] });
export const validatorAuthMiddleware = createAuthMiddleware({ ...commonOptions, allowedRoles: ['Validator'] });

// Generic user auth (allows any valid registered role)
export const userAuthMiddleware = createAuthMiddleware(commonOptions);

export const adminAuthMiddleware = createAuthMiddleware({
    introspectionUrl,
    clientId: env.keycloak.admin.clientId,
    clientSecret: env.keycloak.admin.clientSecret,
    allowedRoles: ['admin']
},);
