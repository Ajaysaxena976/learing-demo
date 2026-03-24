import { Request, Response } from 'express';
import {
    GetGateHandler, VerifyGateHandler, VerifyCredentialsHandler, VerifyOtpHandler
} from '../../../application/handlers/SuperAuthHandlers';
import { success, failure } from '@platform/types';

export class SuperAuthController {
    constructor(
        private getGate: GetGateHandler,
        private verifyGate: VerifyGateHandler,
        private verifyCreds: VerifyCredentialsHandler,
        private verifyOtp: VerifyOtpHandler
    ) { }

    /**
     * @swagger
     * /super-auth/gate:
     *   get:
     *     summary: Level 1 - Get  Security Question
     *     tags: [SuperAdminAuth]
     *     responses:
     *       200:
     *         description: Random security question
     */
    async getGateQuestion(req: Request, res: Response) {
        try {
            const result = await this.getGate.execute();
            res.json(success(result, 'Security Question'));
        } catch (e: any) {
            res.status(500).json(failure(e.message));
        }
    }

    /**
     * @swagger
     * /super-auth/gate/verify:
     *   post:
     *     summary: Level 1 - Verify Answer
     *     tags: [SuperAdminAuth]
     *     requestBody:
     *       content:
     *         application/json:
     *           schema:
     *             type: object
     *             properties:
     *               id: { type: string }
     *               answer: { type: string }
     *     responses:
     *       200:
     *         description: Returns gateToken
     */
    async verifyGateAnswer(req: Request, res: Response) {
        try {
            const { id, answer } = req.body;
            const result = await this.verifyGate.execute(id, answer);
            res.json(success(result, 'Gate Passed'));
        } catch (e: any) {
            res.status(401).json(failure(e.message));
        }
    }

    /**
     * @swagger
     * /super-auth/login:
     *   post:
     *     summary: Level 2 - Credentials Login
     *     tags: [SuperAdminAuth]
     *     requestBody:
     *       content:
     *         application/json:
     *           schema:
     *             type: object
     *             properties:
     *               email: { type: string }
     *               password: { type: string }
     *               gateToken: { type: string }
     *     responses:
     *       200:
     *         description: Returns otpToken (OTP sent to console/email)
     */
    async login(req: Request, res: Response) {
        try {
            const { email, password, gateToken } = req.body;
            const result = await this.verifyCreds.execute(email, password, gateToken);
            res.json(success(result, 'Credentials Verified. OTP Sent.'));
        } catch (e: any) {
            res.status(401).json(failure(e.message));
        }
    }

    /**
     * @swagger
     * /super-auth/otp:
     *   post:
     *     summary: Level 3 - Final OTP Verification
     *     tags: [SuperAdminAuth]
     *     requestBody:
     *       content:
     *         application/json:
     *           schema:
     *             type: object
     *             properties:
     *               otp: { type: string }
     *               otpToken: { type: string }
     *     responses:
     *       200:
     *         description: Final Authentication Token
     */
    async verifyOtpCode(req: Request, res: Response) {
        try {
            const { otp, otpToken } = req.body;
            const result = await this.verifyOtp.execute(otp, otpToken);
            res.json(success(result, 'Login Successful'));
        } catch (e: any) {
            res.status(401).json(failure(e.message));
        }
    }
}
