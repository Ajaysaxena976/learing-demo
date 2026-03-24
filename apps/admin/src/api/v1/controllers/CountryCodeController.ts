    // src/interfaces/controllers/CountryCodeController.ts
    import { Request, Response } from 'express';
    import { GetPublicCountryCodesHandler } from '../../../application/handlers/GetPublicCountryCodesHandler';
    import { CountryCodeRepository } from '../../../infrastructure/db/repositories/CountryCodeRepository';
    import { failure, success } from '@platform/types';

    export class CountryCodeController {
        private getPublicCountryCodesHandler: GetPublicCountryCodesHandler;

        constructor() {
            const repo = new CountryCodeRepository();
            this.getPublicCountryCodesHandler = new GetPublicCountryCodesHandler(repo);
        }

        /**
         * @swagger
         * /public/country-codes:
         *   get:
         *     summary: Get all active country codes for mobile number dropdown
         *     tags: [Public - Country Codes]
         *     description: Public endpoint - No authentication required
         *     responses:
         *       200:
         *         description: List of active country codes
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
         *                       name:
         *                         type: string
         *                         example: "India"
         *                       code:
         *                         type: string
         *                         example: "IN"
         *                       dialCode:
         *                         type: string
         *                         example: "+91"
         *                       flag:
         *                         type: string
         *                         example: "🇮🇳"
         *                       displayOrder:
         *                         type: number
         *                         example: 1
         *                 message:
         *                   type: string
         *                   example: Country codes fetched successfully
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
         *                 message:
         *                   type: string
         *                   example: Internal server error
         */
        async getPublicCountryCodes(req: Request, res: Response) {
            try {
                const result = await this.getPublicCountryCodesHandler.execute();
               return  res.status(200).json(success(result, 'Country codes fetched successfully'));
            } catch (e: any) {
              return  res.status(500).json(failure(e.message));
            }
        }

        
    }