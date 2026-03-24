import { Request, Response } from 'express';
import { PublishCourse } from '../../../application/commands/PublishCourse';
import { PublishCourseHandler } from '../../../application/handlers/PublishCourseHandler';

import { ValidationError } from '@platform/observability';

export class PublishCourseController {
    constructor(private readonly handler: PublishCourseHandler) { }

    /**
     * @openapi
     * /courses/{courseId}/publish:
     *   post:
     *     tags:
     *       - Courses
     *     summary: Publish a course
     *     description: Makes a drafted course live for students.
     *     security:
     *       - bearerAuth: []
     *     parameters:
     *       - in: path
     *         name: courseId
     *         required: true
     *         schema:
     *           type: string
     *     responses:
     *       200:
     *         description: Course published successfully
     *         content:
     *           application/json:
     *             schema:
     *               $ref: '#/components/schemas/PublishCourseResponse'
     *       400:
     *         description: Invalid input
     *         content:
     *           application/json:
     *             schema:
     *               $ref: '#/components/schemas/ErrorResponse'
     *       401:
     *         description: Unauthorized
     */
    async handle(req: Request, res: Response, next: any) {
        const { courseId } = req.params;
        try {
            const command = new PublishCourse(courseId);
            await this.handler.execute(command);
            res.json({ message: 'Course published' });
        } catch (error: any) {
            next(new ValidationError(error.message));
        }
    }
}
