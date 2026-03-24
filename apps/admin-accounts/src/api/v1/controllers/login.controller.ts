import { Request, Response, NextFunction } from 'express';
import { LoginAdminHandler } from '../../../application/handlers/LoginAdminHandler';
import { LoginAdmin } from '../../../application/commands/LoginAdmin';
import { success, failure } from '@platform/types';

export class LoginController {
    constructor(private readonly handler: LoginAdminHandler) { }

    /**
     * @swagger
     * /login:
     *   post:
     *     tags:
     *       - Authentication
     *     summary: Admin Login
     *     description: Authenticates an admin and returns a JWT token.
     *     requestBody:
     *       required: true
     *       content:
     *         application/json:
     *           schema:
     *             type: object
     *             properties:
     *               email:
     *                 type: string
     *               password:
     *                 type: string
     *     responses:
     *       200:
     *         description: Login successful
     *       401:
     *         description: Invalid credentials
     */
    async handle(req: Request, res: Response, next: NextFunction) {
        try {
            const { email, password } = req.body;
            const command = new LoginAdmin(email, password);
            const result = await this.handler.execute(command);
            res.status(200).json(success(result, 'Login successful'));
        } catch (error: any) {
            console.error('Login Error:', error);
            const isDev = process.env.NODE_ENV !== 'production';
            return res.status(401).json(
                failure(
                    'Invalid credentials or login failed',
                    'LOGIN_FAILED',
                    error.message,
                    isDev ? error.stack : undefined
                )
            );
        }
    }
}
