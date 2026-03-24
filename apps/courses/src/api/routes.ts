import { Router, Request, Response } from 'express';
import { CourseQueryController } from './controllers/CourseQuery.controller';

const router = Router();
const controller = new CourseQueryController();

router.get('/', (req: Request, res: Response) => controller.getCatalog(req, res));
router.get('/:id', (req: Request, res: Response) => controller.getCourseDetails(req, res));

export { router as routes };
