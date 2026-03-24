import { Request, Response } from 'express';
import { GetAllSkillsHandler } from '../../../application/handlers/GetAllSkillsHandler';
import { AddSkillHandler } from '../../../application/handlers/AddSkillHandler';
import { DeleteSkillHandler } from '../../../application/handlers/DeleteSkillHandler';
import { SkillRepository } from '../../../infrastructure/db/repositories/SkillRepository';
import { failure, success } from '@platform/types';

export class SkillController {
    private getAllSkillsHandler: GetAllSkillsHandler;
    private addSkillHandler: AddSkillHandler;
    private deleteSkillHandler: DeleteSkillHandler;

    constructor() {
        const repo = new SkillRepository();
        this.getAllSkillsHandler = new GetAllSkillsHandler(repo); // Just repo, no search
        this.addSkillHandler = new AddSkillHandler(repo);
        this.deleteSkillHandler = new DeleteSkillHandler(repo);
    }
        /**
     * @swagger
     * /skills:
     *   get:
     *     summary: Get all skills with optional filtering
     *     description: Returns a list of all skills. If search param provided, filters skills by name.
     *     tags: [Public Skills]
     *     parameters:
     *       - in: query
     *         name: search
     *         required: false
     *         schema:
     *           type: string
     *         description: Optional string to filter skills by name
     *         example: java
     *     responses:
     *       200:
     *         description: List of skills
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
     *                       name:
     *                         type: string
     *                 message:
     *                   type: string
     *                   example: Skills fetched successfully
     */
    async getAllSkills(req: Request, res: Response) {
        try {
            const { search } = req.query;
            
            // Pass search to handler - if empty, returns all; if has value, filters
            const result = await this.getAllSkillsHandler.execute(search as string);

          return res.status(200).json(success(result, "Skills fetched successfully"));
        } catch (e: any) {
          return res.status(500).json(failure("Failed to fetch skills", "internal server error", 500, e.message));
        }
    }

    /**
     * @swagger
     * /skills:
     *   post:
     *     summary: Add a new skill
     *     description: Adds a skill to the global list. Limited to maximum 10 skills total.
     *     tags: [Public Skills]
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
     *                 description: Name of the skill to add
     *                 example: "Data Science"
     *     responses:
     *       201:
     *         description: Skill created successfully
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
     *                     name:
     *                       type: string
     *                 message:
     *                   type: string
     *                   example: Skill added successfully
     *       400:
     *         description: Bad request - Missing name or skill already exists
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
     *                   example: Skill already exists
     *       403:
     *         description: Forbidden - Skill limit reached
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
     *                   example: Skill limit reached. Maximum 10 skills allowed.
     */

    // Rest of your methods (addSkill, deleteSkill) remain exactly the same
    async addSkill(req: Request, res: Response) {
        try {
            const { name } = req.body;

            if (!name || typeof name !== 'string' || name.trim() === '') {
                return res.status(400).json(failure('Skill name is required', 'Bad request', 400, 'Skill name is required'));
            }

            const trimmedName = name.trim();
            const result = await this.addSkillHandler.execute(trimmedName);
            
        return res.status(201).json(success({ 
                id: result.id,
                name: result.name 
            }, 'Skill added successfully'));
        } catch (e: any) {
            if (e.message.includes('already exists')) {
               return res.status(400).json(failure("Skill already exists", "Bad request", 400, e.message));
            } else if (e.message.includes('limit reached')) {
              return  res.status(403).json(failure("Skill limit reached. Maximum 10 skills allowed.", "Forbidden", 403, e.message));
            } else {
               return res.status(500).json(failure("Failed to add skill", "internal server error", 500, e.message));
            }
        }
    }

     /**
 * @swagger
 * /skills/{id}:
 *
 *   delete:
 *     summary: Delete a skill
 *     description: Deletes a skill from the global list by ID
 *     tags: [Public Skills]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         example: "4c8d2d79-2652-4e8c-af6f-ba93729828d0"
 *     responses:
 *       200:
 *         description: Skill deleted successfully
 */

    async deleteSkill(req: Request, res: Response) {
        try {
            const { id } = req.params;

            if (!id) {
                return res.status(400).json(failure("Skill ID is required", "Bad request", 400));
            }

            const decodedId = decodeURIComponent(id);
            await this.deleteSkillHandler.execute(decodedId);
            
           return res.json(success(null, 'Skill deleted successfully'));
        } catch (e: any) {
            if (e.message.includes('not found')) {
              return  res.status(404).json(failure("Skill not found", "Not found", 404, e.message));
            } else {
             return   res.status(500).json(failure("Failed to delete skill", "internal server error", 500, e.message));
            }
        }
    }
}