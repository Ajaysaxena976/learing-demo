import { Router } from 'express';
import { CourseController } from '../controllers/Course.controller';
import { CourseRepository } from '../../../infrastructure/db/repositories/CourseRepository';
import { OutboxRepository } from '../../../infrastructure/db/repositories/OutboxRepository';

const router = Router();
// Dependency Injection (Standard Magnum Manual DI)
const repository = new CourseRepository(new OutboxRepository());
const controller = new CourseController(repository);

router.get('/catalog', (req, res) => controller.getCatalog(req, res));
router.get('/:id', (req, res) => controller.getCourseDetails(req, res));

export default router;
