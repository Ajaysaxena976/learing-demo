import request from 'supertest';
import express from 'express';
import { routes } from '../../src/api/v1/routes';
import { AdminRepository } from '../../src/infrastructure/db/repositories/AdminRepository';
import { RoleRepository } from '../../src/infrastructure/db/repositories/RoleRepository';
import { KeycloakAuthService } from '@platform/auth';

// MOCKS
jest.mock('../../src/infrastructure/db/repositories/AdminRepository');
jest.mock('../../src/infrastructure/db/repositories/RoleRepository');
jest.mock('../../src/infrastructure/db/repositories/SecurityQuestionRepository');
jest.mock('../../src/infrastructure/db/repositories/OutboxRepository');

// Mock Auth Lib
jest.mock('@platform/auth', () => ({
    KeycloakAuthService: jest.fn().mockImplementation(() => ({
        login: jest.fn().mockResolvedValue({ access_token: 'mock-token' }),
        register: jest.fn().mockResolvedValue('new-user-id')
    })),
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

describe('Admin Management API', () => {
    const adminRepoProto = AdminRepository.prototype;
    const roleRepoProto = RoleRepository.prototype;

    beforeEach(() => {
        jest.clearAllMocks();
    });

    it('POST /admins - Create Admin', async () => {
        jest.spyOn(roleRepoProto, 'findByName').mockResolvedValue({ id: 'r1', name: 'SUPER_ADMIN' } as any);
        jest.spyOn(adminRepoProto, 'save').mockResolvedValue(undefined);

        const res = await request(app).post('/api/v1/admin-accounts/admins').send({
            email: 'new@test.com', password: 'pass', role: 'SUPER_ADMIN'
        });
        expect(res.status).toBe(201);
    });

    it('POST /login - Login Admin', async () => {
        const mockAdmin = {
            id: { value: '1' }, email: 'test@test.com',
            role: { id: 'r1', name: 'SUPER_ADMIN', permissions: [] }
        };
        jest.spyOn(adminRepoProto, 'findByEmail').mockResolvedValue(mockAdmin as any);

        const res = await request(app).post('/api/v1/admin-accounts/login').send({
            email: 'test@test.com', password: 'pass'
        });
        expect(res.status).toBe(200);
        expect(res.body.data.user.role.name).toBe('SUPER_ADMIN');
    });

    it('PUT /admins/:id/role - Assign Role', async () => {
        const mockAdmin = {
            id: { value: '1' }, role: {}, updateRole: jest.fn().mockReturnThis()
        };
        jest.spyOn(adminRepoProto, 'findById').mockResolvedValue(mockAdmin as any);
        jest.spyOn(roleRepoProto, 'findByName').mockResolvedValue({ id: 'r2', name: 'EDITOR' } as any);
        jest.spyOn(adminRepoProto, 'save').mockResolvedValue(undefined);

        const res = await request(app).put('/api/v1/admin-accounts/admins/1/role').send({ role: 'EDITOR' });
        expect(res.status).toBe(200);
    });
});
