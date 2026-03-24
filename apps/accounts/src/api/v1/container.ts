import { UserRepository } from '../../infrastructure/db/repositories/UserRepository';
import { OutboxRepository } from '../../infrastructure/db/repositories/OutboxRepository';
import { RoleRepository } from '../../infrastructure/db/repositories/RoleRepository';
import { KeycloakAuthService } from '@platform/auth';
import { env } from '../../config/env';

import { RegisterUserHandler } from '../../application/handlers/RegisterUserHandler';
import { LoginUserHandler } from '../../application/handlers/LoginUserHandler';
import { LoginValidatorHandler } from '../../application/handlers/LoginValidatorHandler';
import { CreateRoleHandler } from '../../application/handlers/CreateRoleHandler';
import { RegisterStaffHandler } from '../../application/handlers/RegisterStaffHandler';
import { GetRolesHandler } from '../../application/handlers/GetRolesHandler';
import { UpdateStaffRoleHandler } from '../../application/handlers/UpdateStaffRoleHandler';
import { UpdateRoleHandler } from '../../application/handlers/UpdateRoleHandler';
import { VerifyEmailHandler } from '../../application/handlers/VerifyEmailHandler';
import { InitiateVerificationHandler } from '../../application/handlers/InitiateVerificationHandler';
import { RegisterWeb3UserHandler } from '../../application/handlers/RegisterWeb3UserHandler';
import { LoginWeb3UserHandler } from '../../application/handlers/LoginWeb3UserHandler';
import { SubmitValidatorNominationHandler } from '../../application/handlers/SubmitValidatorNominationHandler';
import { GetValidatorNominationStatusHandler } from '../../application/handlers/GetValidatorNominationStatusHandler';
import { ValidatorNominationRepository } from '../../infrastructure/db/repositories/ValidatorNominationRepository';
import { EmailVerificationRepository } from '../../infrastructure/db/repositories/EmailVerificationRepository';
import { RegisterController } from './controllers/register.controller';
import { LoginController } from './controllers/login.controller';
import { ProfileController } from './controllers/profile.controller';
import { RoleController } from './controllers/role.controller';
import { ValidatorAuthController } from './controllers/validator-auth.controller';

// 1. Core Services & Repositories
export const authService = new KeycloakAuthService(env.keycloak);
export const outboxRepository = new OutboxRepository();
export const userRepository = new UserRepository(outboxRepository);
export const emailVerificationRepository = new EmailVerificationRepository(outboxRepository);
export const validatorRepository = new ValidatorNominationRepository();
export const roleRepository = new RoleRepository();

// 2. Application Handlers
export const registerHandler = new RegisterUserHandler(userRepository, emailVerificationRepository, authService);
export const initiateVerificationHandler = new InitiateVerificationHandler(emailVerificationRepository, userRepository, validatorRepository);
export const verifyHandler = new VerifyEmailHandler(emailVerificationRepository);
export const registerWeb3UserHandler = new RegisterWeb3UserHandler(userRepository, authService);
export const loginWeb3UserHandler = new LoginWeb3UserHandler(userRepository, authService);
export const loginHandler = new LoginUserHandler(userRepository, authService);
export const loginValidatorHandler = new LoginValidatorHandler(userRepository, validatorRepository, authService);
export const submitNominationHandler = new SubmitValidatorNominationHandler(validatorRepository, emailVerificationRepository, outboxRepository);
export const getNominationStatusHandler = new GetValidatorNominationStatusHandler(validatorRepository);

import { GetProfileHandler } from '../../application/handlers/GetProfileHandler';
import { UpdateProfileHandler } from '../../application/handlers/UpdateProfileHandler';
export const getProfileHandler = new GetProfileHandler(userRepository);
export const updateProfileHandler = new UpdateProfileHandler(userRepository);

export const createRoleHandler = new CreateRoleHandler(roleRepository);
export const registerStaffHandler = new RegisterStaffHandler(userRepository, roleRepository, authService);
export const getRolesHandler = new GetRolesHandler(roleRepository);
export const updateStaffRoleHandler = new UpdateStaffRoleHandler(userRepository, roleRepository);
export const updateRoleHandler = new UpdateRoleHandler(roleRepository);

// 3. Controllers
export const registerController = new RegisterController(registerHandler, verifyHandler, initiateVerificationHandler, registerWeb3UserHandler);
export const loginController = new LoginController(loginHandler, loginWeb3UserHandler, loginValidatorHandler);
export const profileController = new ProfileController(getProfileHandler, updateProfileHandler);
export const validatorAuthController = new ValidatorAuthController(initiateVerificationHandler, verifyHandler, submitNominationHandler, getNominationStatusHandler);

export const roleController = new RoleController(
    createRoleHandler,
    registerStaffHandler,
    getRolesHandler,
    updateStaffRoleHandler,
    updateRoleHandler
);
