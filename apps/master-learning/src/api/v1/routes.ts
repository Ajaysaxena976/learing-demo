import { Router, Request, Response } from 'express';
import { CreateCourseController } from './controllers/create-course.controller';
import { PublishCourseController } from './controllers/publish-course.controller';

import swaggerUi from 'swagger-ui-express';
import { getOpenApiSpec } from './openapi';

const router = Router();

// Documentation
if (process.env.ENABLE_SWAGGER !== 'false') {
    const spec = getOpenApiSpec('Master Learning');
    router.use('/docs', swaggerUi.serve);
    router.get('/docs', swaggerUi.setup(spec));
    router.get('/docs/openapi.json', (req: Request, res: Response) => {
        res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
        res.setHeader('Pragma', 'no-cache');
        res.setHeader('Expires', '0');
        res.json(spec);
    });
}

const createController = new CreateCourseController();
const publishController = new PublishCourseController({} as any);

router.post('/courses', (req: Request, res: Response, next: any) => createController.handle(req, res, next));
router.post('/courses/:courseId/publish', (req: Request, res: Response, next: any) => publishController.handle(req, res, next));

export { router as routes };
