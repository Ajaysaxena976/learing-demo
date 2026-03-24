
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

// Mock controllers
jest.mock('../../src/api/v1/controllers/update-policy.controller', () => {
    return {
        UpdatePolicyController: jest.fn().mockImplementation(() => ({
            handle: (req: any, res: any, next: any) => {
                const { key } = req.body;
                if (!key) {
                    return next({ statusCode: 400, message: 'Invalid input', code: 'VALIDATION_ERROR' });
                }
                res.status(200).json({ message: 'Policy updated' });
            }
        }))
    };
});

// Load OpenAPI spec
const spec = getOpenApiSpec('Admin Service') as any;
jestOpenAPI(spec);

describe('Admin Service API Contract', () => {
    const app = createApp();

    describe('PATCH /api/v1/admin/policies', () => {
        it('should satisfy OpenAPI spec for policy update', async () => {
            const res = await request(app)
                .patch('/api/v1/admin/policies')
                .send({
                    key: 'MAX_LOGIN_ATTEMPTS',
                    value: '5'
                });

            expect(res.status).toBe(200);
            expect(res).toSatisfyApiSpec();
        });

        it('should satisfy OpenAPI spec for invalid input', async () => {
            const res = await request(app)
                .patch('/api/v1/admin/policies')
                .send({
                    // Missing key
                    value: '5'
                });

            expect(res.status).toBe(400);
            expect(res).toSatisfyApiSpec();
        });
    });
});
