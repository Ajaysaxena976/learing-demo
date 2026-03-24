import { Router, Request, Response } from 'express';
import { createRbacMiddleware } from './middleware/rbac.middleware';
// Removed duplicate import
import swaggerUi from 'swagger-ui-express';
import { getOpenApiSpec } from './openapi';

const router = Router();

// Documentation
if (process.env.ENABLE_SWAGGER !== 'false') {
    // Serve openapi.json — computed fresh on each request (no-cache, bypasses ts-node module cache)
    router.get('/docs/openapi.json', (req: Request, res: Response) => {
        const spec = getOpenApiSpec('Admin Accounts');
        res.setHeader('Content-Type', 'application/json');
        res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
        res.setHeader('Pragma', 'no-cache');
        res.setHeader('Expires', '0');
        res.json(spec);
    });

    const spec = getOpenApiSpec('Admin Accounts');
    router.use('/docs', swaggerUi.serve);
    router.get('/docs', swaggerUi.setup(spec, {
        swaggerOptions: {
            url: '/api/v1/admin-accounts/docs/openapi.json',
        },
        customCss: '.swagger-ui .topbar { display: none }',
        customSiteTitle: "Magnum Admin Accounts API"
    }));
}

// Dependencies
import { OutboxRepository } from '../../infrastructure/db/repositories/OutboxRepository';
import { AdminRepository } from '../../infrastructure/db/repositories/AdminRepository';
import { RoleRepository } from '../../infrastructure/db/repositories/RoleRepository';
import { KeycloakAuthService } from '@platform/auth';
import { createAuthMiddleware } from '@platform/auth';
import { CreateAdminHandler } from '../../application/handlers/CreateAdminHandler';
import { LoginAdminHandler } from '../../application/handlers/LoginAdminHandler';

import { CreateAdminController } from './controllers/create-admin.controller';
import { LoginController } from './controllers/login.controller';

import { env } from '../../config/env';

const outboxRepo = new OutboxRepository();
const adminRepo = new AdminRepository(outboxRepo);
const roleRepo = new RoleRepository();
const authService = new KeycloakAuthService(env.keycloak);
const authMiddleware = createAuthMiddleware({
    introspectionUrl: `${env.keycloak.baseUrl}/realms/${env.keycloak.realm}/protocol/openid-connect/token/introspect`,
    clientId: env.keycloak.clientId,
    clientSecret: env.keycloak.clientSecret || ''
});

const createAdminHandler = new CreateAdminHandler(adminRepo, roleRepo, authService);
const createAdminController = new CreateAdminController(createAdminHandler);

const loginAdminHandler = new LoginAdminHandler(adminRepo, authService);
const loginController = new LoginController(loginAdminHandler);

const checkPermission = createRbacMiddleware(adminRepo);



// Role Management
import {
    GetRolesHandler, CreateRoleHandler, UpdateRoleHandler, DeleteRoleHandler, GetPermissionsHandler
} from '../../application/handlers/RoleHandlers';
import { RoleController } from './controllers/role.controller';

const getRolesHandler = new GetRolesHandler(roleRepo);
const createRoleHandler = new CreateRoleHandler(roleRepo);
const updateRoleHandler = new UpdateRoleHandler(roleRepo);
const deleteRoleHandler = new DeleteRoleHandler(roleRepo);
const getPermissionsHandler = new GetPermissionsHandler(roleRepo);

// Super Login
// Super Auth (3-Level Security)
import { SecurityQuestionRepository } from '../../infrastructure/db/repositories/SecurityQuestionRepository';
import {
    GetGateHandler, VerifyGateHandler, VerifyCredentialsHandler, VerifyOtpHandler
} from '../../application/handlers/SuperAuthHandlers';
import { SuperAuthController } from './controllers/super-login.controller';

const secRepo = new SecurityQuestionRepository();
const getGate = new GetGateHandler(secRepo);
const verifyGate = new VerifyGateHandler(secRepo);
const verifyCreds = new VerifyCredentialsHandler(adminRepo, authService);
const verifyOtp = new VerifyOtpHandler(adminRepo);

const superAuthController = new SuperAuthController(getGate, verifyGate, verifyCreds, verifyOtp);

// Admin Management (Assign Role)
import { AssignRoleHandler } from '../../application/handlers/AssignRoleHandler';
import { AdminController } from './controllers/admin.controller';
import { UserRole } from '../../domain/constants/roles';


const assignRoleHandler = new AssignRoleHandler(adminRepo, roleRepo);
const adminController = new AdminController(assignRoleHandler);

const roleController = new RoleController(
    getRolesHandler, createRoleHandler, updateRoleHandler, deleteRoleHandler, getPermissionsHandler
);

// Validator Nomination Management
import { ValidatorNominationRepository } from '../../infrastructure/db/repositories/ValidatorNominationRepository';
import {
    ListValidatorNominationsHandler,
    GetValidatorNominationHandler,
    ReviewValidatorNominationHandler
} from '../../application/handlers/ValidatorNominationHandlers';
import { ValidatorNominationController } from './controllers/validator-nomination.controller';

const nominationRepo = new ValidatorNominationRepository();
const listNominationHandler = new ListValidatorNominationsHandler(nominationRepo);
const getNominationHandler = new GetValidatorNominationHandler(nominationRepo);
const reviewNominationHandler = new ReviewValidatorNominationHandler(nominationRepo, outboxRepo);
const validatorNominationController = new ValidatorNominationController(
    listNominationHandler, getNominationHandler, reviewNominationHandler
);


// Public Routes
router.post('/admins', authMiddleware, checkPermission(UserRole.SUPER_ADMIN), (req: Request, res: Response, next: any) => createAdminController.handle(req, res, next));
router.post('/login', (req: Request, res: Response, next: any) => loginController.handle(req, res, next));
// Super Auth Routes
router.get('/super-auth/gate', (req: Request, res: Response) => superAuthController.getGateQuestion(req, res));
router.post('/super-auth/gate/verify', (req: Request, res: Response) => superAuthController.verifyGateAnswer(req, res));
router.post('/super-auth/login', (req: Request, res: Response) => superAuthController.login(req, res));
router.post('/super-auth/otp', (req: Request, res: Response) => superAuthController.verifyOtpCode(req, res));

// Protected Routes


// Roles
// RBAC Middleware

// Roles
router.get('/roles', authMiddleware, checkPermission('role.read'), (req: Request, res: Response) => roleController.list(req, res));
router.post('/roles', authMiddleware, checkPermission('role.create'), (req: Request, res: Response) => roleController.create(req, res));
router.put('/roles/:id', authMiddleware, checkPermission('role.update'), (req: Request, res: Response) => roleController.update(req, res));
router.delete('/roles/:id', authMiddleware, checkPermission('role.delete'), (req: Request, res: Response) => roleController.delete(req, res));
router.get('/permissions', authMiddleware, checkPermission('permission.read'), (req: Request, res: Response) => roleController.listPermissions(req, res));

// Admin Management
router.put('/admins/:id/role', authMiddleware, checkPermission('admin.update'), (req: Request, res: Response) => adminController.assignRole(req, res));

// Validator Nominations (Auth temporarily disabled for testing)
router.get('/nominations', (req: Request, res: Response, next) => validatorNominationController.list(req, res, next));
router.get('/nominations/:id', (req: Request, res: Response, next) => validatorNominationController.getDetails(req, res, next));
router.patch('/nominations/:id/status', (req: Request, res: Response, next) => validatorNominationController.review(req, res, next));


export { router as routes };
