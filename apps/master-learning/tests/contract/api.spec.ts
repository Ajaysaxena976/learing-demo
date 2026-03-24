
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
jest.mock('../../src/api/v1/controllers/create-course.controller', () => {
    return {
        CreateCourseController: jest.fn().mockImplementation(() => ({
            handle: (req: any, res: any, next: any) => {
                const { title } = req.body;
                if (!title) {
                    return next({ statusCode: 400, message: 'Invalid input', code: 'VALIDATION_ERROR' });
                }
                res.status(201).json({ message: 'Course created' });
            }
        }))
    };
});

jest.mock('../../src/api/v1/controllers/publish-course.controller', () => {
    return {
        PublishCourseController: jest.fn().mockImplementation(() => ({
            handle: (req: any, res: any) => {
                res.status(200).json({ message: 'Course published' });
            }
        }))
    };
});

// Load OpenAPI spec
const spec = getOpenApiSpec('Master Learning') as any;
jestOpenAPI(spec);

describe('Master Learning Service API Contract', () => {
    const app = createApp();

    describe('POST /api/v1/master-learning/courses', () => {
        it('should satisfy OpenAPI spec for course creation', async () => {
            const res = await request(app)
                .post('/api/v1/master-learning/courses')
                .send({
                    title: 'Advanced Typescript',
                    description: 'Learn advanced features.'
                });

            expect(res.status).toBe(201);
            expect(res).toSatisfyApiSpec();
        });
    });

    describe('POST /api/v1/master-learning/courses/{courseId}/publish', () => {
        it('should satisfy OpenAPI spec for publish course', async () => {
            const res = await request(app)
                .post('/api/v1/master-learning/courses/123/publish')
                .send();

            expect(res.status).toBe(200);
            expect(res).toSatisfyApiSpec();
        });
    });
});
