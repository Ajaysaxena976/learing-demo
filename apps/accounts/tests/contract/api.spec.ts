
import request from 'supertest';
import { createApp } from '../../src/app';
import jestOpenAPI from 'jest-openapi';
import { getOpenApiSpec } from '../../src/api/v1/openapi';

// Mock auth middleware
jest.mock('@platform/auth', () => ({
    createAuthMiddleware: () => (req: any, res: any, next: any) => {
        req.user = { id: '123', email: 'test@example.com', sub: 'keycloak-123' };
        next();
    }
}));

// Mock container to avoid service instantiation
jest.mock('../../src/api/v1/container', () => ({
    registerController: {
        registerStudent: (req: any, res: any) => {
            if (!req.body.password) return res.status(400).json({ message: 'Invalid input' });
            res.status(201).json({ message: 'User registered' });
        },
        registerTeacher: (req: any, res: any) => res.status(201).json({ message: 'User registered' }),
        registerInstitute: (req: any, res: any) => res.status(201).json({ message: 'User registered' }),
        registerValidator: (req: any, res: any) => res.status(201).json({ message: 'User registered' }),
    },
    loginController: {
        loginStudent: (req: any, res: any) => res.status(200).json({ token: 'abc' }),
        loginTeacher: (req: any, res: any) => res.status(200).json({ token: 'abc' }),
        loginInstitute: (req: any, res: any) => res.status(200).json({ token: 'abc' }),
        loginInstituteStaff: (req: any, res: any) => res.status(200).json({ token: 'abc' }),
        loginValidator: (req: any, res: any) => res.status(200).json({ token: 'abc' }),
    },
    profileController: {
        getProfile: (req: any, res: any) => res.status(200).json({ status: 'ok' }),
        updateProfile: (req: any, res: any) => res.status(200).json({ status: 'ok' }),
        getTeacherProfile: (req: any, res: any) => res.status(200).json({ status: 'ok' }),
        updateTeacherProfile: (req: any, res: any) => res.status(200).json({ status: 'ok' }),
        getInstituteProfile: (req: any, res: any) => res.status(200).json({ status: 'ok' }),
        updateInstituteProfile: (req: any, res: any) => res.status(200).json({ status: 'ok' }),
        getValidatorProfile: (req: any, res: any) => {
            res.status(200).json({
                message: "Validator profile data",
                data: { id: "123", email: "validator@example.com" }
            });
        },
        updateValidatorProfile: (req: any, res: any) => {
            res.status(200).json({
                success: true,
                data: { id: "123", name: "Updated Validator" }
            });
        }
    },
    roleController: {
        getAvailablePermissions: (req: any, res: any) => res.status(200).json({ permissions: [] }),
        createRole: (req: any, res: any) => res.status(201).json({ role: {} }),
        getRoles: (req: any, res: any) => res.status(200).json({ roles: [] }),
        getRole: (req: any, res: any) => res.status(200).json({ role: {} }),
        updateRole: (req: any, res: any) => res.status(200).json({ role: {} }),
        registerStaff: (req: any, res: any) => res.status(201).json({ message: 'Staff registered' }),
        updateStaffRole: (req: any, res: any) => res.status(200).json({ status: 'ok' })
    }
}));

// Remove individual controller mocks since we mock the container
// jest.mock('../../src/api/v1/controllers/register.controller', ... );
// jest.mock('../../src/api/v1/controllers/profile.controller', ... );

// Load OpenAPI spec
const spec = getOpenApiSpec('Accounts') as any;
jestOpenAPI(spec);

describe('Accounts Service API Contract', () => {
    const app = createApp();

    describe('POST /api/v1/accounts/student/register', () => {
        it('should satisfy OpenAPI spec for valid registration', async () => {
            const res = await request(app)
                .post('/api/v1/accounts/student/register')
                .send({
                    email: 'test@example.com',
                    name: 'Test User',
                    password: 'password123'
                });

            expect(res.status).toBe(201);
            expect(res).toSatisfyApiSpec();
        });

        it('should satisfy OpenAPI spec for invalid input', async () => {
            const res = await request(app)
                .post('/api/v1/accounts/student/register')
                .send({
                    email: 'invalid-email',
                    // Missing parameters
                });

            expect(res.status).toBe(400);
            expect(res).toSatisfyApiSpec();
        });
    });

    describe('GET /api/v1/accounts/student/profile', () => {
        it('should satisfy OpenAPI spec for profile retrieval', async () => {
            const res = await request(app)
                .get('/api/v1/accounts/student/profile');

            expect(res.status).toBe(200);
            expect(res).toSatisfyApiSpec();
        });
    });

    describe('Validator Profile API', () => {
        it('should satisfy OpenAPI spec for GET /validator/profile', async () => {
            const res = await request(app)
                .get('/api/v1/accounts/validator/profile');

            expect(res.status).toBe(200);
            expect(res).toSatisfyApiSpec();
        });

        it('should satisfy OpenAPI spec for PATCH /validator/profile', async () => {
            const res = await request(app)
                .patch('/api/v1/accounts/validator/profile')
                .send({
                    name: 'Updated Validator',
                    bio: 'I am a validator',
                    kycStatus: 'VERIFIED'
                });

            expect(res.status).toBe(200);
            expect(res).toSatisfyApiSpec();
        });
    });
});
