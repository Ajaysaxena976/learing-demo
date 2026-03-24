import { Request, Response, NextFunction } from 'express';
import {
    ListValidatorNominationsHandler,
    GetValidatorNominationHandler,
    ReviewValidatorNominationHandler
} from '../../../application/handlers/ValidatorNominationHandlers';
import { success } from '@platform/types';
import { ValidationError } from '@platform/observability';

export class ValidatorNominationController {
    constructor(
        private readonly listHandler: ListValidatorNominationsHandler,
        private readonly getHandler: GetValidatorNominationHandler,
        private readonly reviewHandler: ReviewValidatorNominationHandler
    ) { }

    /**
     * @swagger
     * /nominations:
     *   get:
     *     tags:
     *       - Validator Nominations
     *     summary: List all validator nominations
     *     security:
     *       - bearerAuth: []
     *     responses:
     *       200:
     *         description: Success
     */
    list = async (req: Request, res: Response, next: NextFunction) => {
        try {
            const query = req.query as any;
            const nominations = await this.listHandler.execute(query);
            res.status(200).json(success(nominations, 'Validator nominations retrieved successfully', 200));
        } catch (error: any) {
            next(error);
        }
    }

    /**
     * @swagger
     * /nominations/{id}:
     *   get:
     *     tags:
     *       - Validator Nominations
     *     summary: Get nomination details
     *     security:
     *       - bearerAuth: []
     *     parameters:
     *       - in: path
     *         name: id
     *         required: true
     *         schema:
     *           type: string
     *     responses:
     *       200:
     *         description: Success
     */
    getDetails = async (req: Request, res: Response, next: NextFunction) => {
        try {
            const { id } = req.params;
            const nomination = await this.getHandler.execute(id);
            res.status(200).json(success(nomination, 'Nomination details retrieved successfully', 200));
        } catch (error: any) {
            next(error);
        }
    }

    /**
     * @swagger
     * /nominations/{id}/status:
     *   patch:
     *     tags:
     *       - Validator Nominations
     *     summary: Review a validator nomination
     *     security:
     *       - bearerAuth: []
     *     parameters:
     *       - in: path
     *         name: id
     *         required: true
     *         schema:
     *           type: string
     *     requestBody:
     *       required: true
     *       content:
     *         application/json:
     *           schema:
     *             type: object
     *             required:
     *               - status
     *             properties:
     *               status:
     *                 type: string
     *                 enum: [APPROVED, REJECTED]
     *               adminRemarks:
     *                 type: string
     *     responses:
     *       200:
     *         description: Success
     */
    review = async (req: Request, res: Response, next: NextFunction) => {
        try {
            const { id } = req.params;
            const { status, adminRemarks } = req.body;

            if (!status) throw new ValidationError('Status is required');

            const result = await this.reviewHandler.execute(id, status, adminRemarks);
            res.status(200).json(success(result, `Nomination ${status.toLowerCase()} successfully`, 200));
        } catch (error: any) {
            next(error);
        }
    }
}
