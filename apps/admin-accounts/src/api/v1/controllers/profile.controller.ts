import { Request, Response, NextFunction } from 'express';
import { GetAdminProfileHandler } from '../../../application/handlers/GetAdminProfileHandler';
import { AuthenticatedRequest } from '@platform/auth';
import { success, failure } from '@platform/types';



/**
 * @swagger
 * /me:
 *   get:
 *     summary: Get authenticated admin profile
 *     tags: [Admin Accounts]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Admin profile details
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
 *                   example: "Profile retrieved successfully"
 *                 data:
 *                   type: object
 *                   properties:
 *                     id:
 *                       type: string
 *                     email:
 *                       type: string
 *                     role:
 *                       type: string
 *       401:
 *         description: Unauthorized
 */
export class ProfileController {
    constructor(private readonly handler: GetAdminProfileHandler) { }

    async handle(req: AuthenticatedRequest, res: Response, next: NextFunction) {
        try {
            if (!req.user || !req.user.email) {
                return res.status(401).json(failure('User context missing', 'UNAUTHORIZED'));
            }

            const result = await this.handler.execute(req.user.email);
            res.status(200).json(success(result, 'Profile retrieved successfully'));
        } catch (error: any) {
            // Log the error internally
            console.error('ProfileController Error:', error);

            // Return failure response with details
            const isDev = process.env.NODE_ENV !== 'production';
            return res.status(500).json(
                failure(
                    error.message || 'Internal Server Error',
                    'INTERNAL_ERROR',
                    500,
                    undefined,
                    isDev ? error.stack : undefined
                )
            );
        }
    }
}
