import { failure, success } from '@platform/types';
import { CreateCountryHandler } from '../../../application/handlers/CreateCountryHandler';
import { DeleteCountryHandler } from 'apps/admin/src/application/handlers/DeleteCountryHandler';
import { GetAllCountriesHandler } from 'apps/admin/src/application/handlers/GetAllCountriesHandler';
import { Request, Response } from 'express';


export class CountryController {
  constructor(
    private getAllCountriesHandler: GetAllCountriesHandler,
     private deleteCountryHandler: DeleteCountryHandler,
     private createCountryHandler: CreateCountryHandler
  ) {}

  /**
 * @swagger
 * components:
 *   schemas:
 *     Country:
 *       type: object
 *       properties:
 *         id:
 *           type: string
 *           format: uuid
 *           example: "123e4567-e89b-12d3-a456-426614174000"
 *         name:
 *           type: string
 *           example: "India"
 *         createdAt:
 *           type: string
 *           format: date-time
 */

/**
 * @swagger
 * /public/all-country:
 *   get:
 *     summary: Get all countries
 *     description: Returns a list of all countries
 *     tags: [Countries]
 *     responses:
 *       200:
 *         description: List of countries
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
 *                     $ref: '#/components/schemas/Country'
 *                 message:
 *                   type: string
 *                   example: Countries fetched successfully
 */
  async getAllCountries(req: Request, res: Response) {
    try {
      const result = await this.getAllCountriesHandler.execute();
      return res.json(success(result, 'Countries fetched successfully'));
    } catch (e: any) {
     return res.status(500).json(failure("Failed to fetch countries","internal server error",e.message));
    }
  }


/**
 * @swagger
 * /public/all-country:
 *   post:
 *     summary: Create a new country
 *     description: Adds a new country to the system (Admin only)
 *     tags: [Countries]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/CreateCountryRequest'
 *           example:
 *             name: "xyz"
 *     responses:
 *       201:
 *         description: Country created successfully
 *       400:
 *         description: Bad request - Country name is required
 *       409:
 *         description: Conflict - Country already exists
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden - Admin access required
 */
 async createHandler(req: Request, res: Response) {
    try {
      const { name } = req.body;
      const result = await this.createCountryHandler.execute(name);
      res.status(201).json(success(result, 'Country created successfully'));
    } catch (e: any) {
      if (e.message === 'Country already exists') {
        res.status(409).json(failure(e.message));
      } else if (e.message === 'Country name is required') {
        res.status(400).json(failure(e.message));
      } else {
        res.status(500).json(failure(e.message));
      }
    }
  }


/**
 * @swagger
 * /public/all-country/{id}:
 *   delete:
 *     summary: Delete a country by ID
 *     description: Deletes a country from the system (Admin only)
 *     tags: [Countries]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: Country ID
 *     responses:
 *       200:
 *         description: Country deleted successfully
 *       404:
 *         description: Country not found
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden - Admin access required
 */
  async deleteCountry(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const result = await this.deleteCountryHandler.execute(id);
      res.json(success(result, 'Country deleted successfully'));
    } catch (e: any) {
      if (e.message === 'Country not found') {
        res.status(404).json(failure(e.message));
      } else {
        res.status(500).json(failure(e.message));
      }
    }
}
}