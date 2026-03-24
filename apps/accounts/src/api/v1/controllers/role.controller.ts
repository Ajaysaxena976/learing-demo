import { CreateRoleHandler } from '../../../application/handlers/CreateRoleHandler';
import { RegisterStaffHandler } from '../../../application/handlers/RegisterStaffHandler';
import { GetRolesHandler } from '../../../application/handlers/GetRolesHandler';
import { success } from '@platform/types';
import { ValidationError } from '@platform/observability';

import { UpdateStaffRoleHandler } from '../../../application/handlers/UpdateStaffRoleHandler';
import { UpdateRoleHandler } from '../../../application/handlers/UpdateRoleHandler';
import { AvailablePermissionsList } from '../../../domain/constants/permissions';

export class RoleController {
    constructor(
        private readonly createRoleHandler: CreateRoleHandler,
        private readonly registerStaffHandler: RegisterStaffHandler,
        private readonly getRolesHandler: GetRolesHandler,
        private readonly updateStaffRoleHandler: UpdateStaffRoleHandler,
        private readonly updateRoleHandler: UpdateRoleHandler
    ) { }

    /**
     * @swagger
     * /institute/roles:
     *   post:
     *     tags:
     *       - Institute RBAC
     *     summary: Create a new role
     *     security:
     *       - bearerAuth: []
     *     requestBody:
     *       required: true
     *       content:
     *         application/json:
     *           schema:
     *             $ref: '#/components/schemas/CreateRoleRequest'
     *     responses:
     *       201:
     *         description: Role created successfully
     */
    createRole = async (req: any, res: any, next: any) => {
        try {
            // instituteId should ideally come from the authenticated user token (req.user.id)
            // But for now, we might expect it in body if admin or inferred.
            // Assuming the logged-in user IS the institute.
            const instituteId = req.user.id;
            const { name, permissions, description } = req.body;

            const role = await this.createRoleHandler.execute({ instituteId, name, permissions, description });
            res.status(201).json(success(role, 'Role created successfully', 201));
        } catch (error: any) {
            next(new ValidationError(error.message));
        }
    }

    /**
     * @swagger
     * /institute/roles:
     *   get:
     *     tags:
     *       - Institute RBAC
     *     summary: Get all roles defined by the institute
     *     security:
     *       - bearerAuth: []
     *     responses:
     *       200:
     *         description: List of roles
     */
    getRoles = async (req: any, res: any, next: any) => {
        try {
            const instituteId = req.user.id;
            const roles = await this.getRolesHandler.execute(instituteId);
            res.status(200).json(success(roles, 'Roles retrieved successfully'));
        } catch (error: any) {
            next(error);
        }
    }

    /**
     * @swagger
     * /institute/staff:
     *   post:
     *     tags:
     *       - Institute RBAC
     *     summary: Register a new staff member
     *     security:
     *       - bearerAuth: []
     *     requestBody:
     *       required: true
     *       content:
     *         application/json:
     *           schema:
     *             $ref: '#/components/schemas/RegisterStaffRequest'
     *     responses:
     *       201:
     *         description: Staff registered successfully
     */
    registerStaff = async (req: any, res: any, next: any) => {
        try {
            const instituteId = req.user.id;
            const { email, name, password, roleId } = req.body;

            const userResult = await this.registerStaffHandler.execute({
                instituteId,
                email,
                name,
                password,
                roleId
            });

            res.status(201).json(success(userResult, 'Staff registered successfully', 201));
        } catch (error: any) {
            next(new ValidationError(error.message));
        }
    }

    /**
     * @swagger
     * /institute/staff/{userId}/role:
     *   patch:
     *     tags:
     *       - Institute RBAC
     *     summary: Update role of a staff member
     *     security:
     *       - bearerAuth: []
     *     parameters:
     *       - in: path
     *         name: userId
     *         required: true
     *         schema:
     *           type: string
     *     requestBody:
     *       required: true
     *       content:
     *         application/json:
     *           schema:
     *             $ref: '#/components/schemas/UpdateStaffRoleRequest'
     *     responses:
     *       200:
     *         description: Staff role updated successfully
     */
    updateStaffRole = async (req: any, res: any, next: any) => {
        try {
            const instituteId = req.user.id;
            const { userId } = req.params;
            const { roleId } = req.body;

            // We need an UpdateStaffRoleHandler injected
            await this.updateStaffRoleHandler.execute({
                instituteId,
                staffUserId: userId,
                newRoleId: roleId
            });

            res.status(200).json(success(null, 'Staff role updated successfully'));
        } catch (error: any) {
            next(new ValidationError(error.message));
        }
    }

    /**
     * @swagger
     * /institute/roles/{roleId}:
     *   patch:
     *     tags:
     *       - Institute RBAC
     *     summary: Update an existing role
     *     security:
     *       - bearerAuth: []
     *     parameters:
     *       - in: path
     *         name: roleId
     *         required: true
     *         schema:
     *           type: string
     *     requestBody:
     *       content:
     *         application/json:
     *           schema:
     *             $ref: '#/components/schemas/UpdateRoleRequest'
     *     responses:
     *       200:
     *         description: Role updated successfully
     */
    updateRole = async (req: any, res: any, next: any) => {
        try {
            const instituteId = req.user.id;
            const { roleId } = req.params;
            const { name, permissions, description } = req.body;

            // Accessing handler via property
            await this.updateRoleHandler.execute({
                instituteId,
                roleId,
                name,
                permissions,
                description
            });

            res.status(200).json(success(null, 'Role updated successfully'));
        } catch (error: any) {
            next(new ValidationError(error.message));
        }
    }

    /**
     * @swagger
     * /institute/available-permissions:
     *   get:
     *     tags:
     *       - Institute RBAC
     *     summary: Get list of all available system permissions
     *     security:
     *       - bearerAuth: []
     *     responses:
     *       200:
     *         description: List of available permissions
     */
    getAvailablePermissions = async (req: any, res: any, next: any) => {
        try {
            const permissions = AvailablePermissionsList;
            res.status(200).json(success(permissions, 'Available permissions retrieved successfully'));
        } catch (error: any) {
            next(error);
        }
    }
}
