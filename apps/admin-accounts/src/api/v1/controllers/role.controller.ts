import { Request, Response } from 'express';
import {
    GetRolesHandler, CreateRoleHandler, UpdateRoleHandler, DeleteRoleHandler, GetPermissionsHandler,
    CreateRole, UpdateRole
} from '../../../application/handlers/RoleHandlers';
import { success, failure } from '@platform/types';

export class RoleController {
    constructor(
        private readonly getRolesHandler: GetRolesHandler,
        private readonly createRoleHandler: CreateRoleHandler,
        private readonly updateRoleHandler: UpdateRoleHandler,
        private readonly deleteRoleHandler: DeleteRoleHandler,
        private readonly getPermissionsHandler: GetPermissionsHandler
    ) { }

    /**
     * @swagger
     * /roles:
     *   get:
     *     summary: List all roles
     *     tags: [Roles]
     *     security:
     *       - bearerAuth: []
     *     responses:
     *       200:
     *         description: List of roles
     */
    async list(req: Request, res: Response) {
        try {
            const roles = await this.getRolesHandler.execute();
            res.json(success(roles, 'Roles retrieved'));
        } catch (e: any) {
            res.status(500).json(failure(e.message));
        }
    }

    /**
     * @swagger
     * /roles:
     *   post:
     *     summary: Create a new role
     *     tags: [Roles]
     *     security:
     *       - bearerAuth: []
     *     requestBody:
     *       required: true
     *       content:
     *         application/json:
     *           schema:
     *             type: object
     *             properties:
     *               name:
     *                 type: string
     *               permissions:
     *                 type: array
     *                 items:
     *                   type: string
     *     responses:
     *       201:
     *         description: Role created
     */
    async create(req: Request, res: Response) {
        try {
            const { name, permissions } = req.body;
            await this.createRoleHandler.execute(new CreateRole(name, permissions || []));
            res.status(201).json(success(null, 'Role created'));
        } catch (e: any) {
            res.status(400).json(failure(e.message));
        }
    }

    /**
     * @swagger
     * /roles/{id}:
     *   put:
     *     summary: Update a role
     *     tags: [Roles]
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
     *               name:
     *                 type: string
     *               permissions:
     *                 type: array
     *                 items:
     *                   type: string
     *     responses:
     *       200:
     *         description: Role updated
     */
    async update(req: Request, res: Response) {
        try {
            const { id } = req.params;
            const { name, permissions } = req.body;
            await this.updateRoleHandler.execute(new UpdateRole(id, name, permissions || []));
            res.json(success(null, 'Role updated'));
        } catch (e: any) {
            res.status(400).json(failure(e.message));
        }
    }

    /**
     * @swagger
     * /roles/{id}:
     *   delete:
     *     summary: Delete a role
     *     tags: [Roles]
     *     security:
     *       - bearerAuth: []
     *     parameters:
     *       - in: path
     *         name: id
     *         required: true
     *     responses:
     *       200:
     *         description: Role deleted
     */
    async delete(req: Request, res: Response) {
        try {
            const { id } = req.params;
            await this.deleteRoleHandler.execute(id);
            res.json(success(null, 'Role deleted'));
        } catch (e: any) {
            res.status(400).json(failure(e.message));
        }
    }

    /**
     * @swagger
     * /permissions:
     *   get:
     *     summary: List all available permissions
     *     tags: [Roles]
     *     security:
     *       - bearerAuth: []
     *     responses:
     *       200:
     *         description: List of permissions
     */
    async listPermissions(req: Request, res: Response) {
        try {
            const perms = await this.getPermissionsHandler.execute();
            res.json(success(perms, 'Permissions retrieved'));
        } catch (e: any) {
            res.status(500).json(failure(e.message));
        }
    }
}
