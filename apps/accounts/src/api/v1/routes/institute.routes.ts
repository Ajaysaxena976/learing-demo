import { Router } from 'express';
import { createAuthMiddleware } from '@platform/auth';
import { requirePermission } from '../../middlewares/rbac.middleware';
import { InstitutePermissions } from '../../../domain/constants/permissions';
import { roleController } from '../container';

const router = Router();

// Institute RBAC Management
router.get('/institute/available-permissions', createAuthMiddleware({ allowedRoles: ['Institute', 'InstituteStaff'] }), requirePermission(InstitutePermissions.ALL), roleController.getAvailablePermissions);

router.post('/institute/roles', createAuthMiddleware({ allowedRoles: ['Institute', 'InstituteStaff'] }), requirePermission(InstitutePermissions.CREATE_ROLES), roleController.createRole);
router.get('/institute/roles', createAuthMiddleware({ allowedRoles: ['Institute', 'InstituteStaff'] }), requirePermission(InstitutePermissions.VIEW_ROLES), roleController.getRoles);
router.patch('/institute/roles/:roleId', createAuthMiddleware({ allowedRoles: ['Institute', 'InstituteStaff'] }), requirePermission(InstitutePermissions.EDIT_ROLES), roleController.updateRole);

router.post('/institute/staff', createAuthMiddleware({ allowedRoles: ['Institute', 'InstituteStaff'] }), requirePermission(InstitutePermissions.CREATE_STAFF), roleController.registerStaff);
router.patch('/institute/staff/:userId/role', createAuthMiddleware({ allowedRoles: ['Institute', 'InstituteStaff'] }), requirePermission(InstitutePermissions.EDIT_STAFF), roleController.updateStaffRole);

export { router as instituteRoutes };
