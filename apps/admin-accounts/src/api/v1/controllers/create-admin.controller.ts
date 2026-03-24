import { CreateAdmin } from '../../../application/commands/CreateAdmin';
import { CreateAdminHandler } from '../../../application/handlers/CreateAdminHandler';
import { Request, Response } from 'express';

import { ValidationError } from '@platform/observability';
import { success, failure } from '@platform/types';

export class CreateAdminController {
    constructor(private readonly handler: CreateAdminHandler) { }

    /**
     * @swagger
     * /admins:
     *   post:
     *     tags:
     *       - Administration
     *     summary: Create a new admin
     *     description: Provision a new administrative account.
     *     security:
     *       - bearerAuth: []
     *     requestBody:
     *       required: true
     *       content:
     *         application/json:
     *           schema:
     *             $ref: '#/components/schemas/CreateAdminRequest'
     *     responses:
     *       201:
     *         description: Admin created successfully
     *         content:
     *           application/json:
     *             schema:
     *               $ref: '#/components/schemas/CreateAdminResponse'
     *       400:
     *         description: Invalid input or user already exists
     *         content:
     *           application/json:
     *             schema:
     *               $ref: '#/components/schemas/ErrorResponse'
     *       401:
     *         description: Unauthorized
     */
    async handle(req: Request, res: Response, next: any) {
        try {
            const { email, role, password } = req.body;
            const command = new CreateAdmin(email, role, password);
            await this.handler.execute(command);
            res.status(201).json(success(null, 'Admin created successfully'));
        } catch (error: any) {
            console.error('CreateAdmin Error:', error);
            const isDev = process.env.NODE_ENV !== 'production';
            return res.status(error.statusCode || 400).json(
                failure(
                    error.message || 'Failed to create admin',
                    'REGISTRATION_FAILED',
                    error.statusCode || 400,
                    undefined,
                    isDev ? error.stack : undefined
                )
            );
        }
    }
}
