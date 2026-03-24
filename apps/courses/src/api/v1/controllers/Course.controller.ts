import { Request, Response } from 'express';
import { CourseRepository } from '../../../infrastructure/db/repositories/CourseRepository';

export class CourseController {
    constructor(private readonly repository: CourseRepository) { }

    async getCatalog(req: Request, res: Response) {
        try {
            const courses = await this.repository.getCatalog();
            res.json({
                success: true,
                data: courses,
                meta: {
                    count: courses.length,
                    timestamp: new Date().toISOString()
                }
            });
        } catch (error: any) {
            res.status(500).json({ success: false, error: error.message });
        }
    }

    async getCourseDetails(req: Request, res: Response) {
        try {
            const course = await this.repository.findById(req.params.id);
            if (!course) {
                return res.status(404).json({ success: false, error: 'Course not found' });
            }
            res.json({ success: true, data: course });
        } catch (error: any) {
            res.status(500).json({ success: false, error: error.message });
        }
    }
}
