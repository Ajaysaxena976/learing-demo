import { Router } from 'express';
import { createAuthMiddleware } from '@platform/auth';
import { validateRequest } from '@magnum/observability';
import { UpdateStudentProfileSchema } from '../dtos/schemas';
import { profileController } from '../container';
import { UserRole } from '../../../domain/constants/roles';

const router = Router();

// We use createAuthMiddleware to ensure user is logged in.
// Ideally, we might want strict role checking (e.g. only Student), but for now generic auth is fine.
// Use createAuthMiddleware with specific roles for strict enforcement
router.get('/student/profile', createAuthMiddleware({ allowedRoles: [UserRole.STUDENT] }), profileController.getProfile);
router.patch('/student/profile', createAuthMiddleware({ allowedRoles: [UserRole.STUDENT] }), validateRequest(UpdateStudentProfileSchema), profileController.updateProfile);


// Teacher Profile Routes
router.get('/teacher/profile', createAuthMiddleware({ allowedRoles: [UserRole.TEACHER] }), profileController.getTeacherProfile);
router.patch('/teacher/profile', createAuthMiddleware({ allowedRoles: [UserRole.TEACHER] }), profileController.updateTeacherProfile);

// Institute Profile Routes
router.get('/institute/profile', createAuthMiddleware({ allowedRoles: [UserRole.INSTITUTE] }), profileController.getInstituteProfile);
router.patch('/institute/profile', createAuthMiddleware({ allowedRoles: [UserRole.INSTITUTE] }), profileController.updateInstituteProfile);

// Validator Profile Routes
router.get('/validator/profile', createAuthMiddleware({ allowedRoles: [UserRole.VALIDATOR] }), profileController.getValidatorProfile);
router.patch('/validator/profile', createAuthMiddleware({ allowedRoles: [UserRole.VALIDATOR] }), profileController.updateValidatorProfile);

export { router as profileRoutes };
