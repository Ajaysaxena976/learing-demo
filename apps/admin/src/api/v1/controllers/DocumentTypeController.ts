// src/interfaces/controllers/DocumentTypeController.ts
import { Request, Response } from 'express';

import { DocumentTypeRepository } from '../../../infrastructure/db/repositories/DocumentTypeRepository';
import { failure, success } from '@platform/types';
import { GetAllDocumentTypesHandler } from 'apps/admin/src/application/handlers/GetAllDocumentTypesHandler';
import { CreateDocumentTypeHandler } from 'apps/admin/src/application/handlers/CreateDocumentTypeHandler';
import { DeleteDocumentTypeHandler } from 'apps/admin/src/application/handlers/DeleteDocumentTypeHandler';

export class DocumentTypeController {
    private getAllHandler: GetAllDocumentTypesHandler;
    private createHandler: CreateDocumentTypeHandler;
    private deleteHandler: DeleteDocumentTypeHandler;

    constructor() {
        const repo = new DocumentTypeRepository();
        this.getAllHandler = new GetAllDocumentTypesHandler(repo);
        this.createHandler = new CreateDocumentTypeHandler(repo);
        this.deleteHandler = new DeleteDocumentTypeHandler(repo);
    }

    /**
     * @swagger
     * /document-types/get-all:
     *   get:
     *     summary: Get all document types
     *     description: Returns a list of all document type names, sorted by most recent first
     *     tags: [Public - Document Types]
     *     responses:
     *       200:
     *         description: List of document type names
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
     *                   example: ["Passport", "Driving License", "Aadhar Card", "Voter ID", "PAN Card"]
     *                 message:
     *                   type: string
     *                   example: Document types fetched successfully
     *       500:
     *         description: Server error
     */
    async getAll(req: Request, res: Response) {
        try {
            const result = await this.getAllHandler.execute();
          return  res.status(200).json(success(result, 'Document types fetched successfully'));
        } catch (e: any) {
          return   res.status(500).json(failure("Failed to fetch document types", "internal server error", 500, e.message));
        }
    }

    /**
     * @swagger
     * /document-types/create:
     *   post:
     *     summary: Create a new document type
     *     description: Add a new document type to the system
     *     tags: [Public - Document Types]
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
     *                 example: "Birth Certificate"
     *     responses:
     *       200:
     *         description: Document type created successfully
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
     *                       example: "clh3amk9p0000vsy6zq7w8x9y"
     *                     name:
     *                       type: string
     *                       example: "Birth Certificate"
     *                     createdAt:
     *                       type: string
     *                       format: date-time
     *                 message:
     *                   type: string
     *                   example: Document type created successfully
     *       400:
     *         description: Bad request (duplicate or invalid data)
     *         content:
     *           application/json:
     *             schema:
     *               type: object
     *               properties:
     *                 success:
     *                   type: boolean
     *                   example: false
     *                 message:
     *                   type: string
     *                   example: Document type already exists
     *       500:
     *         description: Server error
     */
    async create(req: Request, res: Response) {
        try {
            const { name } = req.body;
            
            if (!name || typeof name !== 'string' || name.trim() === '') {
                return res.status(400).json(failure('Document type name is required'));
            }

            const result = await this.createHandler.execute(name.trim());
          return  res.status(200).json(success(result, 'Document type created successfully'));
        } catch (e: any) {
            const status = e.message.includes('already exists') ? 400 : 500;
           return res.status(500).json(failure("Failed to create document type", "internal server error", status, e.message));
        }
    }
/**
 * @swagger
 * /document-types/delete/{id}:
 *   delete:
 *     summary: Delete a document type
 *     description: Delete a document type by its ID
 *     tags: [Public - Document Types]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Document type ID to delete
 *         example: "clh3amk9p0000vsy6zq7w8x9y"
 *     responses:
 *       200:
 *         description: Document type deleted successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: Document type deleted successfully
 *       404:
 *         description: Document type not found
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: false
 *                 message:
 *                   type: string
 *                   example: Document type not found
 *       500:
 *         description: Server error
 */
async delete(req: Request, res: Response) {
    try {
        const { id } = req.params;  // Changed from 'name' to 'id'
        
        if (!id) {
            return res.status(400).json(failure('Document type ID is required'));
        }

        const result = await this.deleteHandler.execute(id);  // Pass id directly
       return res.json(success(result, 'Document type deleted successfully'));
    } catch (e: any) {
        const status = e.message.includes('not found') ? 404 : 500;
       return res.status(status).json(failure("Failed to delete document type", "internal server error", status, e.message));
    }
}
}