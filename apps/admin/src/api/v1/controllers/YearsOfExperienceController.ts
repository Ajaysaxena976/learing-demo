import { failure, success } from '@platform/types';
import { CreateYearsOfExperienceHandler } from 'apps/admin/src/application/handlers/CreateYearsOfExperienceHandler';
import { DeleteYearsOfExperienceHandler } from 'apps/admin/src/application/handlers/DeleteYearsOfExperienceHandler';
import { GetAllYearsOfExperienceHandler } from 'apps/admin/src/application/handlers/GetAllYearsOfExperienceHandler';
import { YearsOfExperienceRepository } from 'apps/admin/src/infrastructure/db/repositories/YearsOfExperienceRepository';
import { Request, Response } from 'express';


export class YearsOfExperienceController {
    private getAllHandler: GetAllYearsOfExperienceHandler;
    private createHandler: CreateYearsOfExperienceHandler;
    private deleteHandler: DeleteYearsOfExperienceHandler;

    constructor(private repo: YearsOfExperienceRepository) {
        this.getAllHandler = new GetAllYearsOfExperienceHandler(repo);
        this.createHandler = new CreateYearsOfExperienceHandler(repo);
        this.deleteHandler = new DeleteYearsOfExperienceHandler(repo);
    }

/**
 * @swagger
 * tags:
 *   name: Public Years of Experience
 *   description: Publicly accessible years of experience management endpoints
 */

    /**
     * @swagger
     * /years-of-experience:
     *   get:
     *     summary: Get all years of experience entries
     *     description: Returns a list of all years of experience options, sorted by most recent first
     *     tags: [Public Years of Experience]
     *     responses:
     *       200:
     *         description: List of years of experience entries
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
     *                     type: object
     *                     properties:
     *                       id:
     *                         type: string
     *                         format: uuid
     *                         example: "123e4567-e89b-12d3-a456-426614174000"
     *                       name:
     *                         type: string
     *                         example: "3 - 5 Years"
     *                       createdAt:
     *                         type: string
     *                         format: date-time
     *                         example: "2024-01-15T10:30:00Z"
     *                 message:
     *                   type: string
     *                   example: Years of experience fetched successfully
     *       500:
     *         description: Server error
     *         content:
     *           application/json:
     *             schema:
     *               type: object
     *               properties:
     *                 success:
     *                   type: boolean
     *                   example: false
     *                 error:
     *                   type: string
     *                   example: Internal server error
     */
    async getAll(req: Request, res: Response) {
        try {
            const result = await this.getAllHandler.execute();
            res.json(success(result, 'Years of experience fetched successfully'));
        } catch (e: any) {
            res.status(500).json(failure(e.message));
        }
    }

    //
    /**
     * @swagger
     * /years-of-experience:
     *   post:
     *     summary: Create a new years of experience entry
     *     description: Adds a new years of experience option to the system
     *     tags: [Public Years of Experience]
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
     *                 description: Years of experience range
     *                 example: "10 - 15 Years"
     *                 enum:
     *                   - Less than 1 Year
     *                   - 1 - 3 Years
     *                   - 3 - 5 Years
     *                   - 5 - 10 Years
     *                   - 10 Years +
     *     responses:
     *       201:
     *         description: Years of experience entry created successfully
     *         content:
     *           application/json:
     *             schema:
     *               type: object
     *               properties:
     *                 success:
     *                   type: boolean
     *                   example: true
     *                 data:
     *                   type: object
     *                   properties:
     *                     id:
     *                       type: string
     *                       format: uuid
     *                       example: "123e4567-e89b-12d3-a456-426614174000"
     *                     name:
     *                       type: string
     *                       example: "10 - 15 Years"
     *                     createdAt:
     *                       type: string
     *                       format: date-time
     *                       example: "2024-01-15T10:30:00Z"
     *                 message:
     *                   type: string
     *                   example: Years of experience created successfully
     *       400:
     *         description: Bad request - Entry already exists or invalid input
     *         content:
     *           application/json:
     *             schema:
     *               type: object
     *               properties:
     *                 success:
     *                   type: boolean
     *                   example: false
     *                 error:
     *                   type: string
     *                   example: Years of experience entry already exists
     */
    async create(req: Request, res: Response) {
        try {
            const { name } = req.body;
            
            if (!name || typeof name !== 'string' || name.trim().length === 0) {
                return res.status(400).json(failure('Years of experience name is required'));
            }

            const result = await this.createHandler.execute(name.trim());
            res.status(201).json(success(result, 'Years of experience created successfully'));
        } catch (e: any) {
            if (e.message === 'Years of experience entry already exists') {
                res.status(400).json(failure(e.message));
            } else {
                res.status(500).json(failure(e.message));
            }
        }
    }

    /**
     * @swagger
     * /years-of-experience/{id}:
     *   delete:
     *     summary: Delete a years of experience entry by ID
     *     description: Removes a years of experience option from the system
     *     tags: [Public Years of Experience]
     *     parameters:
     *       - in: path
     *         name: id
     *         required: true
     *         schema:
     *           type: string
     *           format: uuid
     *         description: Years of experience entry ID to delete
     *         example: "123e4567-e89b-12d3-a456-426614174000"
     *     responses:
     *       200:
     *         description: Years of experience entry deleted successfully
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
     *                   example: Years of experience deleted successfully
     *       404:
     *         description: Entry not found
     *         content:
     *           application/json:
     *             schema:
     *               type: object
     *               properties:
     *                 success:
     *                   type: boolean
     *                   example: false
     *                 error:
     *                   type: string
     *                   example: Years of experience entry not found
     */
    async delete(req: Request, res: Response) {
        try {
            const { id } = req.params;
            
            if (!id) {
                return res.status(400).json(failure('Years of experience ID is required'));
            }

            await this.deleteHandler.execute(id);
            res.json(success(null, 'Years of experience deleted successfully'));
        } catch (e: any) {
            if (e.message === 'Years of experience entry not found') {
                res.status(404).json(failure(e.message));
            } else {
                res.status(500).json(failure(e.message));
            }
        }
    }


}