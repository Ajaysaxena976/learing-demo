import { RegisterUser } from '../../../application/commands/RegisterUser';
import { RegisterUserHandler } from '../../../application/handlers/RegisterUserHandler';
import { VerifyEmailHandler } from '../../../application/handlers/VerifyEmailHandler';
import { InitiateVerificationHandler } from '../../../application/handlers/InitiateVerificationHandler';
import { RegisterWeb3UserHandler } from '../../../application/handlers/RegisterWeb3UserHandler';
import { RegisterWeb3User } from '../../../application/commands/RegisterWeb3User';
import { VerifyEmail } from '../../../application/commands/VerifyEmail';
import { InitiateVerification } from '../../../application/commands/InitiateVerification';
import { ValidationError } from '@platform/observability';
import { success } from '@platform/types';
import { UserRole } from '../../../domain/constants/roles';
import { env } from '../../../config/env';

export class RegisterController {
    constructor(
        private readonly handler: RegisterUserHandler,
        private readonly verifyHandler: VerifyEmailHandler,
        private readonly initiateHandler: InitiateVerificationHandler,
        private readonly web3Handler: RegisterWeb3UserHandler
    ) { }

    /**
     * @swagger
     * /initiate-verify:
     *   post:
     *     tags:
     *       - Auth
     *     summary: Initiate Email Verification (Pre-registration)
     *     description: |
     *       Initiates email verification for user or validator registration.
     *       - For standard users: Omit the `role` parameter or set it to any value other than 'validator'
     *       - For validators: Set `role` to 'validator' to receive validator-specific verification email
     *     requestBody:
     *       required: true
     *       content:
     *         application/json:
     *           schema:
     *             $ref: '#/components/schemas/InitiateVerificationRequest'
     *           examples:
     *             standardUser:
     *               summary: Standard User Verification
     *               value:
     *                 email: user@example.com
     *             validatorNomination:
     *               summary: Validator Nomination Verification
     *               value:
     *                 email: validator@example.com
     *                 role: validator
     *     responses:
     *       200:
     *         description: Verification email sent successfully
     *         content:
     *           application/json:
     *             schema:
     *               type: object
     *               properties:
     *                 success:
     *                   type: boolean
     *                   example: true
     *                 message:
     *                   type: string
     *                   example: Verification email sent. Please check your inbox.
     *       400:
     *         description: Bad request (email already registered, nomination in process, etc.)
     */
    initiateVerification = async (req: any, res: any, next: any) => {
        try {
            const { email, role } = req.body;
            await this.initiateHandler.execute(new InitiateVerification(email, role));
            res.status(200).json(success(null, 'Verification email sent. Please check your inbox.', 200));
        } catch (error: any) {
            next(new ValidationError(error.message));
        }
    }

    /**
     * @swagger
     * /student/register:
     *   post:
     *     tags:
     *       - Student Auth
     *     summary: Finalize Student Registration
     *     description: Completes the student registration using a verified email token.
     *     requestBody:
     *       required: true
     *       content:
     *         application/json:
     *           schema:
     *             $ref: '#/components/schemas/RegisterStudentRequest'
     *     responses:
     *       201:
     *         description: Student registered successfully
     */
    registerStudent = (req: any, res: any, next: any) => this.register(req, res, next, UserRole.STUDENT);

    /**
     * @swagger
     * /teacher/register:
     *   post:
     *     tags:
     *       - Teacher Auth
     *     summary: Finalize Teacher Registration
     *     description: Completes the teacher registration using a verified email token.
     *     requestBody:
     *       required: true
     *       content:
     *         application/json:
     *           schema:
     *             $ref: '#/components/schemas/RegisterTeacherRequest'
     *     responses:
     *       201:
     *         description: Teacher registered successfully
     */
    registerTeacher = (req: any, res: any, next: any) => this.register(req, res, next, UserRole.TEACHER);

    /**
     * @swagger
     * /institute/register:
     *   post:
     *     tags:
     *       - Institute Auth
     *     summary: Register as an Institute
     *     requestBody:
     *       required: true
     *       content:
     *         application/json:
     *           schema:
     *             $ref: '#/components/schemas/RegisterInstituteRequest'
     *     responses:
     *       201:
     *         description: Institute registered successfully
     */
    registerInstitute = (req: any, res: any, next: any) => this.register(req, res, next, UserRole.INSTITUTE);

    registerValidator = (req: any, res: any, next: any) => this.register(req, res, next, UserRole.VALIDATOR);

    /**
     * @swagger
     * /web3/register:
     *   post:
     *     tags:
     *       - Web3 Auth
     *     summary: Register or Login via Web3 Wallet
     *     description: Registers a new user or logs in an existing one based on walletAddress.
     *     requestBody:
     *       required: true
     *       content:
     *         application/json:
     *           schema:
     *             $ref: '#/components/schemas/RegisterWeb3Request'
     *     responses:
     *       201:
     *         description: Web3 User processed successfully
     */
    registerWeb3 = async (req: any, res: any, next: any) => {
        try {
            const { walletAddress, role, isWeb3 } = req.body;
            const command = new RegisterWeb3User(walletAddress, role as UserRole, isWeb3);
            const authData = await this.web3Handler.execute(command);
            res.status(201).json(success(authData, 'Web3 Wallet processed successfully.', 201));
        } catch (error: any) {
            next(new ValidationError(error.message));
        }
    }

    /**
     * @swagger
     * /verify-email:
     *   get:
     *     tags:
     *       - Auth
     *     summary: Verify User Email
     *     parameters:
     *       - in: query
     *         name: token
     *         required: true
     *         schema:
     *           type: string
     *         description: The verification token sent to the user's email
     *     responses:
     *       302:
     *         description: Redirects to frontend registration finish page
     *       400:
     *         description: Invalid or expired token
     */

    verifyEmail = async (req: any, res: any, next: any) => {
        try {
            const { token } = req.query;
            if (!token) {
                throw new ValidationError('Token is required');
            }

            const session = await this.verifyHandler.execute(new VerifyEmail(token as string));

            console.log(`[RegisterController] Session retrieved:`, {
                email: session.email,
                context: session.context,
                contextType: typeof session.context
            });

            // Determine redirect URL based on context
            const isValidator = session.context === 'validator';
            console.log("isValidator", isValidator);

            const redirectPath = isValidator ? '/validator/nomination' : '/register';
            console.log("redirectPath", redirectPath);
            const registrationUrl = `${env.frontendUrl}${redirectPath}?email=${encodeURIComponent(session.email)}&token=${token}`;
            console.log("registrationUrl", registrationUrl);

            console.log(`[RegisterController] Redirect decision:`, {
                context: session.context,
                isValidator,
                redirectPath,
                finalUrl: registrationUrl
            });

            const pageTitle = isValidator ? 'Validator Email Verified - Magnum' : 'Email Verified - Magnum';
            const successMessage = isValidator
                ? 'Your email has been verified. Redirecting you to the nomination form...'
                : 'Your email has been verified. Redirecting you to complete your registration...';

            return res.status(200).send(`
                <!DOCTYPE html>
                <html>
                <head>
                    <title>${pageTitle}</title>
                    <meta http-equiv="refresh" content="3;url=${registrationUrl}">
                    <style>
                        body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; display: flex; justify-content: center; align-items: center; height: 100vh; margin: 0; background: #f0f4f8; }
                        .card { background: white; padding: 50px; border-radius: 24px; box-shadow: 0 20px 40px rgba(0,0,0,0.08); text-align: center; max-width: 450px; border: 1px solid #e1e8ed; }
                        .icon { font-size: 70px; color: #4caf50; margin-bottom: 25px; animation: scaleUp 0.5s ease-out; }
                        h1 { color: #1a202c; margin-bottom: 15px; font-size: 28px; }
                        p { color: #4a5568; margin-bottom: 10px; line-height: 1.6; font-size: 16px; }
                        .redirect-msg { color: #718096; font-size: 14px; margin-bottom: 35px; }
                        .btn { background: #2d3748; color: white !important; padding: 16px 40px; text-decoration: none; border-radius: 12px; font-weight: 600; display: inline-block; transition: transform 0.2s, background 0.2s; box-shadow: 0 4px 12px rgba(45, 55, 72, 0.2); }
                        .btn:hover { background: #1a202c; transform: translateY(-2px); }
                        @keyframes scaleUp { 0% { transform: scale(0); } 100% { transform: scale(1); } }
                    </style>
                </head>
                <body>
                    <div class="card">
                        <div class="icon">✓</div>
                        <h1>Verification Successful!</h1>
                        <p>Your email <strong>${session.email}</strong> has been verified.</p>
                        <p class="redirect-msg">${successMessage}</p>
                        <a href="${registrationUrl}" class="btn">${isValidator ? 'Continue to Nomination Form' : 'Finish Registration Now'}</a>
                    </div>
                    <script>
                        setTimeout(function() {
                            window.location.href = "${registrationUrl}";
                        }, 3000);
                    </script>
                </body>
                </html>
            `);
        } catch (error: any) {
            res.status(400).send(`
                <!DOCTYPE html>
                <html>
                <head>
                    <title>Verification Error - Magnum</title>
                    <style>
                        body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; display: flex; justify-content: center; align-items: center; height: 100vh; margin: 0; background: #fff5f5; }
                        .card { background: white; padding: 40px; border-radius: 20px; box-shadow: 0 10px 25px rgba(0,0,0,0.05); text-align: center; max-width: 400px; border: 1px solid #ffcfcf; }
                        .icon { font-size: 60px; color: #ff5252; margin-bottom: 20px; }
                        h1 { color: #333; margin-bottom: 10px; }
                        p { color: #666; margin-bottom: 30px; line-height: 1.5; }
                        .btn { background: #666; color: white; padding: 12px 30px; text-decoration: none; border-radius: 30px; font-weight: bold; display: inline-block; }
                    </style>
                </head>
                <body>
                    <div class="card">
                        <div class="icon">✕</div>
                        <h1>Oops!</h1>
                        <p>${error.message || 'The verification link is invalid or has expired.'}</p>
                        <a href="#" onclick="window.close()" class="btn">Close Window</a>
                    </div>
                </body>
                </html>
            `);
        }
    }

    private async register(req: any, res: any, next: any, role: UserRole) {
        try {
            let email, name, password, instituteName, instituteType, token;

            if (role === 'Student' || role === 'Teacher') {
                const { email: emailVal, password: pwd, confirmPassword, token: verifyToken } = req.body;

                if (pwd !== confirmPassword) {
                    return next(new ValidationError('Passwords do not match'));
                }
                email = emailVal;
                password = pwd;
                token = verifyToken;

                if (!email) {
                    return next(new ValidationError('Email is required'));
                }
                name = email.split('@')[0];
            } else {
                ({
                    email, name, password, instituteName, instituteType, token
                } = req.body);
            }

            const command = new RegisterUser(
                email,
                name,
                password,
                role,
                instituteName,
                instituteType,
                token
            );

            const authData = await this.handler.execute(command);

            res.status(201).json(success(authData, 'Account created successfully. Welcome to Magnum!', 201));
        } catch (error: any) {
            next(new ValidationError(error.message));
        }
    }
}
