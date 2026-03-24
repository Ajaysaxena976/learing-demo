import request from 'supertest';
import express from 'express';
import { routes } from '../../src/api/v1/routes';
import { AdminRepository } from '../../src/infrastructure/db/repositories/AdminRepository';
import { SecurityQuestionRepository } from '../../src/infrastructure/db/repositories/SecurityQuestionRepository';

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

describe('Super Admin Auth API (3-Level)', () => {
    const adminRepoProto = AdminRepository.prototype;
    const secRepoProto = SecurityQuestionRepository.prototype;

    beforeEach(() => {
        jest.clearAllMocks();
    });

    it('Full Super Auth Flow', async () => {
        // Mock Data
        jest.spyOn(secRepoProto, 'getRandomQuestion').mockResolvedValue({ id: 'q1', question: 'Q?', answer: 'A' } as any);
        jest.spyOn(secRepoProto, 'findById').mockResolvedValue({ id: 'q1', answer: 'A' } as any);

        const mockAdmin = {
            id: { value: 'a1' }, email: 'super@test.com', role: { name: 'SUPER_ADMIN' }
        };
        jest.spyOn(adminRepoProto, 'findByEmail').mockResolvedValue(mockAdmin as any);
        jest.spyOn(adminRepoProto, 'saveOtp').mockResolvedValue(undefined);
        jest.spyOn(adminRepoProto, 'verifyOtpAndClear').mockResolvedValue(true);
        jest.spyOn(adminRepoProto, 'findById').mockResolvedValue(mockAdmin as any);

        // Level 1: Get Gate
        const r1 = await request(app).get('/api/v1/admin-accounts/super-auth/gate');
        expect(r1.status).toBe(200);

        // Level 1: Verify Gate
        const r2 = await request(app).post('/api/v1/admin-accounts/super-auth/gate/verify').send({ id: 'q1', answer: 'A' });
        expect(r2.status).toBe(200);
        const gateToken = r2.body.data.gateToken;

        // Level 2: Login -> OTP
        const r3 = await request(app).post('/api/v1/admin-accounts/super-auth/login').send({
            email: 'super@test.com', password: 'pass', gateToken
        });
        expect(r3.status).toBe(200);
        expect(r3.body.data.otpRequired).toBe(true);
        const otpToken = r3.body.data.otpToken;

        // Level 3: Verify OTP -> Final Token
        const r4 = await request(app).post('/api/v1/admin-accounts/super-auth/otp').send({
            otp: '123456', otpToken
        });
        expect(r4.status).toBe(200);
        expect(r4.body.data.user.role.name).toBe('SUPER_ADMIN');
    });
});
