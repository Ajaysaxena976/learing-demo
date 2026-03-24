import { Request, Response } from 'express';
import { GetAllSubjectsHandler } from '../../../application/handlers/GetAllSubjectsHandler';
import { SubjectRepository } from '../../../infrastructure/db/repositories/SubjectRepository';
import { failure, success } from '@platform/types';
import { AddSubjectHandler } from '../../../application/handlers/AddSubjectHandler';
import { DeleteSubjectHandler } from '../../../application/handlers/DeleteSubjectHandler';

const repo = new SubjectRepository();
const handler = new GetAllSubjectsHandler(repo);
const addHandler = new AddSubjectHandler(repo);
const deleteHandler = new DeleteSubjectHandler(repo);


/**
 * @swagger
 * /subjects:
 *   get:
 *     summary: Get all subjects
 *     description: Returns a list of all available subjects
 *     tags: [Public Subjects]
 *     responses:
 *       200:
 *         description: List of subject names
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
 *                   example: ["Mathematics", "Physics", "Computer Science"]
 *                 message:
 *                   type: string
 *                   example: Subjects fetched successfully
 */


export class SubjectController {

    async getAllSubjects(req: Request, res: Response) {
        try {
            const result = await handler.execute();
          return  res.json(success(result, 'Subjects fetched successfully'));
        } catch (e: any) {
          return  res.status(500).json(failure("Failed to fetch subjects", "internal server error", 500, e.message));
        }
    }

//adding new subject 
/**
 * @swagger
 * /subjects:
 *   post:
 *     summary: Add a new subject
 *     description: Creates a new subject in the system
 *     tags: [Public Subjects]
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
 *                 example: Artificial Intelligence
 *     responses:
 *       201:
 *         description: Subject added successfully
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
 *                   example: Subject added successfully
 *                 data:
 *                   type: object
 *                   properties:
 *                     id:
 *                       type: string
 *                       example: 14c9d002-58c7-41a2-a438-4f8b0b9f0b6c
 *                     name:
 *                       type: string
 *                       example: Artificial Intelligence
 *       400:
 *         description: Subject already exists or invalid input
 *       500:
 *         description: Internal server error
 */
async addSubject(req: Request, res: Response) {
    try {
        const { name } = req.body;

        const result = await addHandler.execute(name);

     return res.status(200).json(success(result, 'Subject added successfully'));

    } catch (e: any) {
        return res.status(500).json(failure("Failed to add subject", "internal server error ", 500, e.message));
    }
}

//delete subject 
/**
 * @swagger
 * /subjects/{id}:
 *   delete:
 *     summary: Delete a subject
 *     description: Deletes a subject by its ID
 *     tags: [Public Subjects]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: UUID of the subject
 *         example: 14c9d002-58c7-41a2-a438-4f8b0b9f0b6c
 *     responses:
 *       200:
 *         description: Subject deleted successfully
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
 *                   example: Subject deleted successfully
 *       404:
 *         description: Subject not found
 *       500:
 *         description: Internal server error
 */
async deleteSubject(req: Request, res: Response) {
    try {
        const { id } = req.params;

        await deleteHandler.execute(id);

      return res.status(200).json(success(null, 'Subject deleted successfully'));

    } catch (e: any) {
        return res.status(500).json(failure("Failed to delete subject", "internal server error ", 500, e.message));
    }
}


}
