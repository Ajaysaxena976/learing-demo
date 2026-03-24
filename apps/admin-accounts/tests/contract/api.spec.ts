import request from 'supertest';
import { createApp } from '../../src/app';
import jestOpenAPI from 'jest-openapi';
import { getOpenApiSpec } from '../../src/api/v1/openapi';

// Mock global error handler
jest.mock('@platform/observability', () => {
    return {
        ...jest.requireActual('@platform/observability'),
        globalErrorHandler: () => (err: any, req: any, res: any, next: any) => {
            res.status(err.statusCode || 500).json({
                message: err.message,
                error: err.code || 'INTERNAL_ERROR'
            });
        }
    };
});

// MOCKS 
jest.mock('../../src/infrastructure/db/repositories/AdminRepository');
jest.mock('../../src/infrastructure/db/repositories/RoleRepository');
jest.mock('../../src/infrastructure/db/repositories/SecurityQuestionRepository');
jest.mock('../../src/infrastructure/db/repositories/OutboxRepository');

// Mock Auth Lib
jest.mock('@platform/auth', () => ({
    KeycloakAuthService: jest.fn().mockImplementation(() => ({
        login: jest.fn(),
        register: jest.fn()
    })),
    createAuthMiddleware: () => (req: any, res: any, next: any) => next(),
}));

// Mock RBAC
jest.mock('../../src/api/v1/middleware/rbac.middleware', () => ({
    createRbacMiddleware: () => (perm: string) => (req: any, res: any, next: any) => next()
}));


// Mock controllers
jest.mock('../../src/api/v1/controllers/create-admin.controller', () => {
    return {
        CreateAdminController: jest.fn().mockImplementation(() => ({
            handle: (req: any, res: any, next: any) => {
                const { role } = req.body;
                if (!role || role === 'GUEST') {
                    // Simulate error call
                    return next({ statusCode: 400, message: 'Invalid role', code: 'VALIDATION_ERROR' });
                }
                res.status(201).json({ message: 'Admin created' });
            }
        }))
    };
});

// Load OpenAPI spec
const spec = getOpenApiSpec('Admin Accounts') as any;
jestOpenAPI(spec);

describe('Admin Accounts Service API Contract', () => {
    const app = createApp();

    describe('POST /api/v1/admin-accounts/admins', () => {
        it('should satisfy OpenAPI spec for admin creation', async () => {
            const res = await request(app)
                .post('/api/v1/admin-accounts/admins')
                .send({
                    email: 'admin@example.com',
                    role: 'SUPER_ADMIN'
                });

            expect(res.status).toBe(201);
            expect(res).toSatisfyApiSpec();
        });

        it('should satisfy OpenAPI spec for validation error', async () => {
            const res = await request(app)
                .post('/api/v1/admin-accounts/admins')
                .send({
                    // Missing required email
                    role: 'GUEST'
                });

            expect(res.status).toBe(400);
            expect(res).toSatisfyApiSpec();
        });
    });
});
