import { Request, Response } from 'express';
import { AssignRoleHandler } from '../../../application/handlers/AssignRoleHandler';
import { success, failure } from '@platform/types';

export class AdminController {
    constructor(private assignRoleHandler: AssignRoleHandler) { }

    /**
     * @swagger
     * /admins/{id}/role:
     *   put:
     *     summary: Assign a role to an admin
     *     tags:
     *       - Admins
     *     security:
     *       - bearerAuth: []
     *     parameters:
     *       - in: path
     *         name: id
     *         required: true
     *         schema:
     *           type: string
     *     requestBody:
     *       required: true
     *       content:
     *         application/json:
     *           schema:
     *             type: object
     *             properties:
     *               role:
     *                 type: string
     *                 description: Role ID or Name (e.g. SUPER_ADMIN)
     *     responses:
     *       200:
     *         description: Role assigned successfully
     *       400:
     *         description: Invalid role or admin not found
     */
    async assignRole(req: Request, res: Response) {
        try {
            const { id } = req.params;
            const { role } = req.body;
            await this.assignRoleHandler.execute(id, role);
            res.json(success(null, 'Role assigned successfully'));
        } catch (e: any) {
            res.status(400).json(failure(e.message));
        }
    }
}
