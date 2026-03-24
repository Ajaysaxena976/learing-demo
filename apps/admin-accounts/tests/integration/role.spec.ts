import request from 'supertest';
import express from 'express';
import { routes } from '../../src/api/v1/routes';
import { RoleRepository } from '../../src/infrastructure/db/repositories/RoleRepository';

// MOCKS
jest.mock('../../src/infrastructure/db/repositories/AdminRepository');
jest.mock('../../src/infrastructure/db/repositories/RoleRepository');
jest.mock('../../src/infrastructure/db/repositories/SecurityQuestionRepository');
jest.mock('../../src/infrastructure/db/repositories/OutboxRepository');

// Mock Auth Lib (Dependencies needed by the router even if not used directly here)
jest.mock('@platform/auth', () => ({
    KeycloakAuthService: jest.fn(),
    createAuthMiddleware: () => (req: any, res: any, next: any) => {
        req.user = { sub: 'mock-admin-id', email: 'test@magnum.com' };
        next();
    },
}));

// Mock RBAC
jest.mock('../../src/api/v1/middleware/rbac.middleware', () => ({
    createRbacMiddleware: () => (perm: string) => (req: any, res: any, next: any) => next()
}));

// Setup App
const app = express();
app.use(express.json());
app.use('/api/v1/admin-accounts', routes);

describe('Role Management API', () => {
    const roleRepoProto = RoleRepository.prototype;

    beforeEach(() => {
        jest.clearAllMocks();
    });

    it('GET /roles - List Roles', async () => {
        jest.spyOn(roleRepoProto, 'findAll').mockResolvedValue([{ id: 'r1', name: 'SUPER_ADMIN' }] as any);
        const res = await request(app).get('/api/v1/admin-accounts/roles');
        expect(res.status).toBe(200);
        expect(res.body.data[0].name).toBe('SUPER_ADMIN');
    });

    it('POST /roles - Create Role', async () => {
        jest.spyOn(roleRepoProto, 'findByName').mockResolvedValue(null);
        jest.spyOn(roleRepoProto, 'save').mockResolvedValue(undefined);
        const res = await request(app).post('/api/v1/admin-accounts/roles').send({ name: 'TEST_ROLE', permissions: [] });
        expect(res.status).toBe(201);
    });

    it('GET /permissions - List Permissions', async () => {
        jest.spyOn(roleRepoProto, 'findAllPermissions').mockResolvedValue([{ slug: 'admin.create' }] as any);
        const res = await request(app).get('/api/v1/admin-accounts/permissions');
        expect(res.status).toBe(200);
        expect(res.body.data[0].slug).toBe('admin.create');
    });
});
