import { Router } from 'express';
// @ts-ignore
import { validateRequest } from '@magnum/observability';
import { validatorAuthController } from '../container';
import { ValidatorInitiateVerificationSchema, SubmitValidatorNominationSchema } from '../dtos/schemas';

const router = Router();

// Initiation for Validator
router.post('/validator/initiate-verify', validateRequest(ValidatorInitiateVerificationSchema), validatorAuthController.initiateVerification);

// Verification Route for Validator
router.get('/validator/verify-email', validatorAuthController.verifyEmail);

// Nomination Submission
router.post('/validator/nomination', validateRequest(SubmitValidatorNominationSchema), validatorAuthController.submitNomination);

// Get Nomination Status
router.get('/validator/nomination/:id/status', validatorAuthController.getNominationStatus);

export { router as validatorAuthRoutes };
