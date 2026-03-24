import { Request, Response } from 'express';

import { ValidationError } from '@platform/observability';

export class CreateCourseController {
    /**
     * @openapi
     * /courses:
     *   post:
     *     tags:
     *       - Courses
     *     summary: Create a new course
     *     description: Draft a new learning course in the system.
     *     security:
     *       - bearerAuth: []
     *     requestBody:
     *       required: true
     *       content:
     *         application/json:
     *           schema:
     *             $ref: '#/components/schemas/CreateCourseRequest'
     *     responses:
     *       201:
     *         description: Course created successfully
     *         content:
     *           application/json:
     *             schema:
     *               $ref: '#/components/schemas/CreateCourseResponse'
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
        try {
            // Boilerplate for creating a course (Command -> Handler)
            console.log('[MasterLearning] Create course request');
            res.status(201).json({ message: 'Course created (stub)' });
        } catch (error: any) {
            next(new ValidationError(error.message));
        }
    }
}
