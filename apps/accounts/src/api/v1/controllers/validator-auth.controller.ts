import { NextFunction, Request, Response } from 'express';
import { env } from '../../../config/env';
import { InitiateVerificationHandler } from '../../../application/handlers/InitiateVerificationHandler';
import { VerifyEmailHandler } from '../../../application/handlers/VerifyEmailHandler';
import { SubmitValidatorNominationHandler } from '../../../application/handlers/SubmitValidatorNominationHandler';
import { GetValidatorNominationStatusHandler } from '../../../application/handlers/GetValidatorNominationStatusHandler';
import { InitiateVerification } from '../../../application/commands/InitiateVerification';
import { VerifyEmail } from '../../../application/commands/VerifyEmail';
import { SubmitValidatorNomination } from '../../../application/commands/SubmitValidatorNomination';
import { ValidationError } from '@platform/observability';
import { success } from '@platform/types';

export class ValidatorAuthController {
    constructor(
        private readonly initiateHandler: InitiateVerificationHandler,
        private readonly verifyHandler: VerifyEmailHandler,
        private readonly submitNominationHandler: SubmitValidatorNominationHandler,
        private readonly getStatusHandler: GetValidatorNominationStatusHandler
    ) { }

    /**
     * @swagger
     * /validator/initiate-verify:
     *   post:
     *     tags:
     *       - Validator Auth
     *     summary: Initiate Validator Email Verification
     *     description: Sends a validator-specific verification email.
     *     requestBody:
     *       required: true
     *       content:
     *         application/json:
     *           schema:
     *             $ref: '#/components/schemas/ValidatorInitiateVerificationRequest'
     *           example:
     *             email: validator@example.com
     *     responses:
     *       200:
     *         description: Validator verification email sent successfully
     *       400:
     *         description: Bad request
     */
    initiateVerification = async (req: Request, res: Response, next: NextFunction) => {
        try {
            const { email } = req.body;
            await this.initiateHandler.execute(new InitiateVerification(email, 'validator'));
            res.status(200).json(success(null, 'Validator verification email sent. Please check your inbox.', 200));
        } catch (error: any) {
            next(new ValidationError(error.message));
        }
    }

    /**
     * @swagger
     * /validator/verify-email:
     *   get:
     *     tags:
     *       - Validator Auth
     *     summary: Verify Validator Email
     *     parameters:
     *       - in: query
     *         name: token
     *         required: true
     *         schema:
     *           type: string
     *         description: The verification token received in the email link
     *     responses:
     *       200:
     *         description: HTML Success Page
     *       400:
     *         description: Invalid or expired token
     */
    verifyEmail = async (req: Request, res: Response, next: NextFunction) => {
        try {
            const { token } = req.query;
            if (!token) throw new ValidationError('Token is required');

            const session = await this.verifyHandler.execute(new VerifyEmail(token as string));
            const redirectUrl = `${env.frontendUrl}/validator/nomination?email=${encodeURIComponent(session.email)}&token=${token}`;
            const successMessage = 'Your email has been verified. Redirecting you to the nomination form...';

            return res.status(200).send(`
                <!DOCTYPE html>
                <html>
                <head>
                    <title>Validator Email Verified - Magnum</title>
                    <meta http-equiv="refresh" content="3;url=${redirectUrl}">
                    <style>
                        body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; display: flex; justify-content: center; align-items: center; height: 100vh; margin: 0; background: #f0f4f8; }
                        .card { background: white; padding: 50px; border-radius: 24px; box-shadow: 0 20px 40px rgba(0,0,0,0.08); text-align: center; max-width: 450px; border: 1px solid #e1e8ed; }
                        .icon { font-size: 70px; color: #4caf50; margin-bottom: 25px; }
                        h1 { color: #1a202c; font-size: 28px; }
                        .btn { background: #2d3748; color: white !important; padding: 16px 40px; text-decoration: none; border-radius: 12px; font-weight: 600; display: inline-block; }
                    </style>
                </head>
                <body>
                    <div class="card" style="border-top: 5px solid #ff4757;">
                        <div class="icon">✓</div>
                        <h1 style="color: #ff4757;">VALIDATOR VERIFIED!</h1>
                        <p>Your identity <strong>${session.email}</strong> is confirmed.</p>
                        <p>${successMessage}</p>
                        <a href="${redirectUrl}" class="btn" style="background: #ff4757;">Proceed to Nomination Form</a>
                    </div>
                </body>
                </html>
            `);
        } catch (error: any) {
            res.status(400).send(`<html><body><h1>Verification Failed</h1><p>${error.message}</p></body></html>`);
        }
    }

    /**
     * @swagger
     * /validator/nomination:
     *   post:
     *     tags:
     *       - Validator Auth
     *     summary: Submit Validator Nomination
     *     requestBody:
     *       required: true
     *       content:
     *         application/json:
     *           schema:
     *             $ref: '#/components/schemas/SubmitValidatorNominationRequest'
     *     responses:
     *       201:
     *         description: Success
     */
    submitNomination = async (req: Request, res: Response, next: NextFunction) => {
        try {
            const {
                email, firstName, lastName, mobileNumber, country, timeZone,
                currentAffiliation, yearOfExp, motivationStatement, primaryDomain,
                secondaryDomain, preferredReviewType, highestQualification,
                validatorType, availability, priorReviewingExp, linkedInUrl,
                githubUrl, googleScholarUrl, researchPublicationUrl,
                institutionAffiliationUrl, researchProfileLink, portfolioLink,
                contentChannel, daoGovernanceParticipation, communityLeadershipProof,
                policyAcceptance, finalConfirmation
            } = req.body;

            const command = new SubmitValidatorNomination(
                email, firstName, lastName, mobileNumber, country, timeZone,
                currentAffiliation, yearOfExp, motivationStatement, primaryDomain,
                secondaryDomain, preferredReviewType, highestQualification,
                validatorType, availability, priorReviewingExp, linkedInUrl,
                githubUrl, googleScholarUrl, researchPublicationUrl,
                institutionAffiliationUrl, researchProfileLink, portfolioLink,
                contentChannel, daoGovernanceParticipation, communityLeadershipProof,
                policyAcceptance, finalConfirmation
            );

            const nomination = await this.submitNominationHandler.execute(command);
            res.status(201).json(success({ nominationId: nomination.id }, 'Nomination submitted successfully.', 201));
        } catch (error: any) {
            next(new ValidationError(error.message));
        }
    }

    /**
     * @swagger
     * /validator/nomination/{id}/status:
     *   get:
     *     tags:
     *       - Validator Auth
     *     summary: Get Validator Nomination Status
     *     description: Retrieve the current status of a validator nomination using the Nomination ID.
     *     parameters:
     *       - in: path
     *         name: id
     *         required: true
     *         schema:
     *           type: string
     *           format: uuid
     *         description: The unique Nomination ID
     *     responses:
     *       200:
     *         description: Status retrieved successfully
     *       400:
     *         description: Invalid Nomination ID
     *       404:
     *         description: Nomination not found
     */
    getNominationStatus = async (req: Request, res: Response, next: NextFunction) => {
        try {
            const { id } = req.params;
            if (!id) throw new ValidationError('Nomination ID is required');

            const result = await this.getStatusHandler.execute(id);
            res.status(200).json(success(result, 'Nomination status retrieved successfully', 200));
        } catch (error: any) {
            next(new ValidationError(error.message));
        }
    }
}
