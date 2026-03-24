import { LoginUser } from '../../../application/commands/LoginUser';
import { LoginUserHandler } from '../../../application/handlers/LoginUserHandler';
import { LoginValidatorHandler } from '../../../application/handlers/LoginValidatorHandler';
import { LoginWeb3User } from '../../../application/commands/LoginWeb3User';
import { LoginWeb3UserHandler } from '../../../application/handlers/LoginWeb3UserHandler';
import { success } from '@platform/types';
import { UserRole } from '../../../domain/constants/roles';

export class LoginController {
    constructor(
        private readonly handler: LoginUserHandler,
        private readonly web3Handler: LoginWeb3UserHandler,
        private readonly validatorHandler: LoginValidatorHandler
    ) { }

    /**
     * @swagger
     * /login:
     *   post:
     *     tags:
     *       - Auth
     *     summary: Unified Login for all roles
     *     description: Authenticates user and returns tokens along with user role and profile info.
     *     requestBody:
     *       required: true
     *       content:
     *         application/json:
     *           schema:
     *             $ref: '#/components/schemas/LoginRequest'
     *     responses:
     *       200:
     *         description: Login successful
     *         content:
     *           application/json:
     *             schema:
     *                 $ref: '#/components/schemas/LoginResponse'
     */
    loginUser = (req: any, res: any, next: any) => this.login(req, res, next);

    /**
     * @swagger
     * /student/login:
     *   post:
     *     tags:
     *       - Student Auth
     *     summary: "Login as a Student (Deprecated: Use /login)"
     *     requestBody:
     *       required: true
     *       content:
     *         application/json:
     *           schema:
     *             $ref: '#/components/schemas/LoginRequest'
     *     responses:
     *       200:
     *         description: Login successful
     *         content:
     *           application/json:
     *             schema:
     *                 $ref: '#/components/schemas/LoginResponse'
     */

    /**
     * @swagger
     * /teacher/login:
     *   post:
     *     tags:
     *       - Teacher Auth
     *     summary: "Login as a Teacher (Deprecated: Use /login)"
     *     requestBody:
     *       required: true
     *       content:
     *         application/json:
     *           schema:
     *             $ref: '#/components/schemas/LoginRequest'
     *     responses:
     *       200:
     *         description: Login successful
     *         content:
     *           application/json:
     *             schema:
     *                 $ref: '#/components/schemas/LoginResponse'
     */

    /**
     * @swagger
     * /institute/login:
     *   post:
     *     tags:
     *       - Institute Auth
     *     summary: "Login as an Institute (Deprecated: Use /login)"
     *     requestBody:
     *       required: true
     *       content:
     *         application/json:
     *           schema:
     *             $ref: '#/components/schemas/LoginRequest'
     *     responses:
     *       200:
     *         description: Login successful
     *         content:
     *           application/json:
     *             schema:
     *                 $ref: '#/components/schemas/LoginResponse'
     */

    /**
     * @swagger
     * /validator/login:
     *   post:
     *     tags:
     *       - Validator Auth
     *     summary: Login as a Validator
     *     description: |
     *       Authenticates a validator using their unique Validator ID, email, and password.
     *
     *       **Validation Rules:**
     *       - The `validatorId` must match the ID assigned upon nomination approval.
     *       - The `email` must match the email associated with the account.
     *       - The account must have a confirmed validator role.
     *     requestBody:
     *       required: true
     *       content:
     *         application/json:
     *           schema:
     *             $ref: '#/components/schemas/ValidatorLoginRequest'
     *           example:
     *             validatorId: "VAL-1M2ZTP"
     *             email: "validator@example.com"
     *             password: "SecureP@ss123"
     *     responses:
     *       200:
     *         description: Login successful — returns auth tokens and validator profile info
     *         content:
     *           application/json:
     *             schema:
     *               $ref: '#/components/schemas/LoginResponse'
     *       400:
     *         description: |
     *           Validation error. Possible reasons:
     *           - Invalid Validator ID
     *           - Email does not match
     *           - Account status is not active/approved
     *       401:
     *         description: Invalid email or password (Keycloak authentication failed)
     */
    loginValidator = (req: any, res: any, next: any) => this.performValidatorLogin(req, res, next);

    /**
     * @swagger
     * /institute/staff/login:
     *   post:
     *     tags:
     *       - Institute Staff Auth
     *     summary: "Login as Institute Staff (Deprecated: Use /login)"
     *     requestBody:
     *       required: true
     *       content:
     *         application/json:
     *           schema:
     *             $ref: '#/components/schemas/LoginRequest'
     *     responses:
     *       200:
     *         description: Login successful
     *         content:
     *           application/json:
     *             schema:
     *                 $ref: '#/components/schemas/LoginResponse'
     */

    private async login(req: any, res: any, next: any, expectedRole?: UserRole) {
        try {
            const { email, password } = req.body;
            const command = new LoginUser(email, password);
            const result = await this.handler.execute(command);

            // Conditional Role Verification (if provided, for edge cases)
            if (expectedRole && result.user.role !== expectedRole) {
                throw new Error(`Access Denied: You are not a ${expectedRole}. Please login via the ${result.user.role} portal.`);
            }

            res.status(200).json(success(result, 'Login successful', 200));
        } catch (error: any) {
            next(error);
        }
    }

    private async performValidatorLogin(req: any, res: any, next: any) {
        try {
            const { validatorId, email, password } = req.body;
            const result = await this.validatorHandler.execute(validatorId, email, password);

            res.status(200).json(success(result, 'Validator login successful', 200));
        } catch (error: any) {
            next(error);
        }
    }

    /**
     * @swagger
     * /web3/login:
     *   post:
     *     tags:
     *       - Web3 Auth
     *     summary: Login with Wallet Address
     *     requestBody:
     *       required: true
     *       content:
     *         application/json:
     *           schema:
     *             $ref: '#/components/schemas/LoginWeb3Request'
     *     responses:
     *       200:
     *         description: Login successful
     *         content:
     *           application/json:
     *             schema:
     *                 $ref: '#/components/schemas/LoginResponse'
     */
    loginWeb3 = (req: any, res: any, next: any) => this.performWeb3Login(req, res, next);

    private async performWeb3Login(req: any, res: any, next: any) {
        try {
            const { walletAddress, isWeb3 } = req.body;
            const command = new LoginWeb3User(walletAddress, isWeb3);
            const result = await this.web3Handler.execute(command);

            res.status(200).json(success(result, 'Web3 Login successful', 200));
        } catch (error: any) {
            next(error);
        }
    }

}
