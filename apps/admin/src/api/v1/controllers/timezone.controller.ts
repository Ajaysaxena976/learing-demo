import { Request, Response, NextFunction } from 'express';
import { SeedTimezones } from '../../../application/commands/SeedTimezones';
import { SeedTimezonesHandler } from '../../../application/handlers/SeedTimezonesHandler';
import { GetAllTimezonesHandler } from '../../../application/handlers/GetAllTimezonesHandler';
import { TimezoneRepository } from '../../../infrastructure/db/repositories/TimezoneRepository';
import { failure, success } from '@platform/types';

const timezoneRepository = new TimezoneRepository();
const seedHandler = new SeedTimezonesHandler(timezoneRepository);
const getAllHandler = new GetAllTimezonesHandler(timezoneRepository);

export class TimezoneController {



  /**
   * @openapi
   * /timezones:
   *   get:
   *     summary: Get all major timezones
   *     description: Returns a list of all active major timezones formatted as City, Region, Country ( GMT ±HH:MM ).
   *     tags:
   *       - TimeZones
   *     responses:
   *       200:
   *         description: List of timezones retrieved successfully
   *         content:
   *           application/json:
   *             schema:
   *               type: array
   *               items:
   *                 type: object
   *                 properties:
   *                   value:
   *                     type: string
   *                     example: "Adak"
   *                   label:
   *                     type: string
   *                     example: "Adak, Hawaii-Aleutian, United States ( GMT -10:00 )"
   *       500:
   *         description: Internal server error
   */
  async getAll(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await getAllHandler.execute();
    return res.status(200).json(success(result, 'Timezones fetched successfully'));
    } catch (error: any) {
     return res.status(500).json(failure('Failed to fetch timezones', 'internal server error', 500, error.message));
    }
  }
}
