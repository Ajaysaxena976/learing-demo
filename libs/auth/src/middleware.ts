import { Request, Response, NextFunction } from 'express';

export interface AuthenticatedRequest extends Request {
    user?: {
        sub: string;
        email?: string;
        preferred_username?: string;
        roles?: string[];
        [key: string]: any;
    };
}

/**
 * Middleware to validate Keycloak JWT tokens
 * In a real-world scenario, this would verify the token signature using Keycloak's public key.
 */
/**
 * Middleware to validate Keycloak JWT tokens via Online Introspection
 */
export function createAuthMiddleware(options?: {
    introspectionUrl?: string; // Made optional if using local decoding
    clientId?: string;
    clientSecret?: string;
    allowedRoles?: string[]; // New: List of roles allowed to access these routes
}) {
    return async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
        const authHeader = req.headers.authorization;

        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            res.status(401).json({ message: 'Missing or invalid authorization header' });
            return;
        }

       const token = authHeader?.replace(/^Bearer\s+/i, '');
        let userPayload: any;

        if (options && options.introspectionUrl) {
            // ONLINE VERIFICATION (Introspection)
            try {
                const params = new URLSearchParams();
                params.append('token', token);
                params.append('client_id', options.clientId || '');
                params.append('client_secret', options.clientSecret || '');

                const response = await fetch(options.introspectionUrl, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
                    body: params
                });

                if (!response.ok) throw new Error('Introspection failed');

                const data = await response.json();

                if (!data.active) {
                    res.status(401).json({ message: 'Token is inactive or revoked' });
                    return;
                }

                userPayload = {
                    sub: data.sub,
                    email: data.email,
                    preferred_username: data.preferred_username,
                    roles: data.realm_access?.roles || [],
                    ...data
                };
            } catch (error) {
                console.error('Auth Introspection Error:', error);
                res.status(401).json({ message: 'Token validation failed via Keycloak' });
                return;
            }
        } else {
            // FALLBACK: Local Decoding (Dev only)
            try {
                const payloadBase64 = token.split('.')[1];
                if (!payloadBase64) throw new Error('Invalid token structure');
                const payloadJson = Buffer.from(payloadBase64, 'base64').toString();
                userPayload = JSON.parse(payloadJson);

                // Check expiration
                const now = Math.floor(Date.now() / 1000);
                if (userPayload.exp && userPayload.exp < now) {
                    res.status(401).json({ message: 'Token expired' });
                    return;
                }
            } catch (error) {
                res.status(401).json({ message: 'Invalid token' });
                return;
            }
        }

        // --- ENFORCE ROLES ---
        if (options?.allowedRoles && options.allowedRoles.length > 0) {
            // Extract roles from multiple possible locations in the token
            const realmRoles = userPayload.realm_access?.roles || [];
            const clientRoles = userPayload.resource_access?.[options.clientId || '']?.roles || [];
            const topLevelRoles = userPayload.roles || [];

            const userRoles = [...new Set([...realmRoles, ...clientRoles, ...topLevelRoles])];

            // Check for match (Case-Insensitive for robustness, but usually case-sensitive)
            const hasRequiredRole = options.allowedRoles.some(reqRole =>
                userRoles.some(uRole => uRole.toLowerCase() === reqRole.toLowerCase())
            );

            if (!hasRequiredRole) {
                console.error(`[AuthGuard] ACCESS DENIED:`, {
                    user: userPayload.email,
                    required: options.allowedRoles,
                    receivedFound: userRoles,
                    path: req.originalUrl
                });

                res.status(403).json({
                    success: false,
                    message: `Forbidden: You do not have the required role [${options.allowedRoles.join(', ')}] to access this resource.`,
                    receivedRoles: userRoles, // Helping frontend debug
                    code: 'ACCESS_DENIED'
                });
                return;
            }
        }

        req.user = userPayload;
        next();
    };
}
