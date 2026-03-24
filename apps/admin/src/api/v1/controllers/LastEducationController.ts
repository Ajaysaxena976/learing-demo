import { Request, Response } from 'express';
import { GetLastEducationHandler } from '../../../application/handlers/GetLastEducationHandler';
import { EducationLevelRepository } from '../../../infrastructure/db/repositories/EducationLevelRepository';
import { failure, success } from '@platform/types';
import { AddLastEducationHandler } from "./../../../application/handlers/AddLastEducationHandler";
import { DeleteLastEducationHandler } from "./../../../application/handlers/DeleteLastEducationHandler";



export class LastEducationController {
    private getLastEducationHandler: GetLastEducationHandler;
    private addLastEducationHandler: AddLastEducationHandler;
private deleteLastEducationHandler: DeleteLastEducationHandler;

constructor() {
    const repo = new EducationLevelRepository();
    this.getLastEducationHandler = new GetLastEducationHandler(repo);
    this.addLastEducationHandler = new AddLastEducationHandler(repo);
    this.deleteLastEducationHandler = new DeleteLastEducationHandler(repo);
}

    /**
     * @swagger
     * /last-education:
     *   get:
     *     summary: Get last education levels for dropdown
     *     tags: [Last Education]
     *     parameters:
     *       - in: query
     *         name: includeInactive
     *         schema:
     *           type: boolean
     *         description: Include inactive levels (admin only)
     *     responses:
     *       200:
     *         description: List of education levels
     *         content:
     *           application/json:
     *             schema:
     *               type: object
     *               properties:
     *                 success:
     *                   type: boolean
     *                   example: true
     *                 data:
     *                   type: array
     *                   items:
     *                     type: string
     *                   example: ["10th Grade", "12th Grade", "Diploma", "Undergraduate", "Postgraduate", "Other"]
     *                 message:
     *                   type: string
     *                   example: Last education levels fetched successfully
     */
    async getLastEducation(req: Request, res: Response) {
        try {
            const includeInactive = req.query.includeInactive === 'true';
            const result = await this.getLastEducationHandler.execute(includeInactive);
           return res.status(200).json(success(result, 'Last education levels fetched successfully'));
        } catch (e: any) {
            return res.status(500).json(failure("Failed to fetch last education levels", "internal server error", 500, e.message));
        }
    }

//adding last education 
/**
 * @swagger
 * /last-education:
 *   post:
 *     summary: Add new last education level
 *     description: Creates a new education level for dropdown selection. This is a public API.
 *     tags:
 *       - Last Education
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - name
 *             properties:
 *               name:
 *                 type: string
 *                 example: PhD
 *     responses:
 *       201:
 *         description: Education level added successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 statusCode:
 *                   type: number
 *                   example: 201
 *                 message:
 *                   type: string
 *                   example: Education level added successfully
 *                 data:
 *                   type: object
 *                   properties:
 *                     id:
 *                       type: string
 *                       example: 123e4567-e89b-12d3-a456-426614174000
 *                     name:
 *                       type: string
 *                       example: PhD
 *       400:
 *         description: Education level already exists
 *       500:
 *         description: Internal server error
 */
async addLastEducation(req: Request, res: Response) {
    try {
        const { name } = req.body;

        const result = await this.addLastEducationHandler.execute(name);

    return res.status(200).json(success(result, 'Education level added successfully'));

    } catch (e: any) {
       return res.status(500).json(failure("Failed to add last education level", "internal server error", 500, e.message));
    }
}
//delete last education 
/**
 * @swagger
 * /last-education/{id}:
 *   delete:
 *     summary: Delete last education level
 *     description: Deletes an education level by its ID. This is a public API.
 *     tags:
 *       - Last Education
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: UUID of the education level
 *         example: 19c1e0ab-1569-48d5-8569-8aaa2dc3c437
 *     responses:
 *       200:
 *         description: Education level deleted successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 statusCode:
 *                   type: number
 *                   example: 200
 *                 message:
 *                   type: string
 *                   example: Education level deleted successfully
 *       404:
 *         description: Education level not found
 *       500:
 *         description: Internal server error
 */
async deleteLastEducation(req: Request, res: Response) {
    try {
        const { id } = req.params;

        await this.deleteLastEducationHandler.execute(id);

       return res.status(200).json(success(null, 'Education level deleted successfully'));

    } catch (e: any) {
       return res.status(500).json(failure("failed to delete ", "internal server error ", 500, e.message));
    }
}


}