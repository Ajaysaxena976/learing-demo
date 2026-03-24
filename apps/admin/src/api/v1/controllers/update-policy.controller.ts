import { Request, Response } from 'express';
import { UpdatePolicy } from '../../../application/commands/UpdatePolicy';
import { UpdatePolicyHandler } from '../../../application/handlers/UpdatePolicyHandler';

import { ValidationError } from '@platform/observability';

export class UpdatePolicyController {
    constructor(private readonly handler: UpdatePolicyHandler) { }

    // /**
    //  * @openapi
    //  * /policies:
    //  *   patch:
    //  *     tags:
    //  *       - Governance
    //  *     summary: Update platform policy
    //  *     description: Change a platform configuration policy value.
    //  *     security:
    //  *       - bearerAuth: []
    //  *     requestBody:
    //  *       required: true
    //  *       content:
    //  *         application/json:
    //  *           schema:
    //  *             $ref: '#/components/schemas/UpdatePolicyRequest'
    //  *     responses:
    //  *       200:
    //  *         description: Policy updated successfully
    //  *         content:
    //  *           application/json:
    //  *             schema:
    //  *               $ref: '#/components/schemas/UpdatePolicyResponse'
    //  *       400:
    //  *         description: Invalid input
    //  *         content:
    //  *           application/json:
    //  *             schema:
    //  *               $ref: '#/components/schemas/ErrorResponse'
    //  *       401:
    //  *         description: Unauthorized
    //  */
    async handle(req: Request, res: Response, next: any) {
        try {
            const { key, value, adminId } = req.body;
            const command = new UpdatePolicy(key, String(value), adminId || 'system');
            await this.handler.execute(command);
            res.json({ message: 'Policy updated' });
        } catch (error: any) {
            next(new ValidationError(error.message));
        }
    }
}
