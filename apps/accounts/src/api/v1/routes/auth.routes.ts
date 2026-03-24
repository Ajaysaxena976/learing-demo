import { Router } from 'express';
import { validateRequest } from '@magnum/observability';
import {
    RegisterStudentSchema, RegisterTeacherSchema,
    RegisterInstituteSchema, RegisterValidatorSchema,
    LoginSchema, InitiateVerificationSchema,
    RegisterWeb3Schema, LoginWeb3Schema,
    ValidatorLoginSchema
} from '../dtos/schemas';
import { registerController, loginController } from '../container';

const router = Router();

// Initiation
router.post('/initiate-verify', validateRequest(InitiateVerificationSchema), registerController.initiateVerification);

// Common Auth Routes
router.post('/login', validateRequest(LoginSchema), loginController.loginUser);

// Student Routes
router.post('/student/register', validateRequest(RegisterStudentSchema), registerController.registerStudent);
router.post('/student/login', validateRequest(LoginSchema), loginController.loginUser);


// Teacher Routes
router.post('/teacher/register', validateRequest(RegisterTeacherSchema), registerController.registerTeacher);
router.post('/teacher/login', validateRequest(LoginSchema), loginController.loginUser);

// Web3 General Registration
router.post('/web3/register', validateRequest(RegisterWeb3Schema), registerController.registerWeb3);
router.post('/web3/login', validateRequest(LoginWeb3Schema), loginController.loginWeb3);

// Institute Routes (Auth)
router.post('/institute/register', validateRequest(RegisterInstituteSchema), registerController.registerInstitute);
router.post('/institute/login', validateRequest(LoginSchema), loginController.loginUser);
router.post('/institute/staff/login', validateRequest(LoginSchema), loginController.loginUser);

// Validator Routes
router.post('/validator/register', validateRequest(RegisterValidatorSchema), registerController.registerValidator);
router.post('/validator/login', validateRequest(ValidatorLoginSchema), loginController.loginValidator);

// Verification Route (Called from Email link)
router.get('/verify-email', registerController.verifyEmail);

export { router as authRoutes };
