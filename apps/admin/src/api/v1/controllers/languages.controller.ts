import { Request, Response } from 'express';
import { GetSupportedLanguagesHandler } 
  from '../../../application/handlers/GetSupportedLanguagesHandler';

import { failure, success } from '@platform/types';
import { DeleteLanguageHandler } from 'apps/admin/src/application/handlers/DeleteLanguageHandler';
import { AddLanguageHandler } from 'apps/admin/src/application/handlers/AddLanguageHandler';


export class LanguagesController {
 constructor(
  private readonly handler: GetSupportedLanguagesHandler,
  private readonly addLanguageHandler: AddLanguageHandler,
  private readonly deleteLanguageHandler: DeleteLanguageHandler
) {}

  /**
   * @openapi
   * /public/languages:
   *   get:
   *     summary: Get supported languages
   *     description: >
   *       Returns the list of supported languages with country information.
   *       This is a public, read-only API used by frontend applications
   *       to display language selection options.
   *     tags:
   *       - Languages
   *     responses:
   *       200:
   *         description: Supported languages fetched successfully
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
   *                   example: Supported languages
   *                 data:
   *                   type: array
   *                   items:
   *                     type: object
   *                     properties:
   *                       locale:
   *                         type: string
   *                         example: en-GB
   *                       language:
   *                         type: string
   *                         example: English
   *                       country:
   *                         type: string
   *                         example: United Kingdom
   *                       displayName:
   *                         type: string
   *                         example: English (United Kingdom)
   *                       countryCode:
   *                         type: string
   *                         example: GB
   *                       flag:
   *                         type: string
   *                         example: 🇬🇧
   *       500:
   *         description: Internal server error
   */
  async getSupportedLanguages(req: Request, res: Response) {
    try {
      const result = await this.handler.execute();

    
      return   res.status(200).json(success(result, "language fetched successfully"));
    } catch (error: any) {
    
   return   res.status(500).json(failure(
        "Failed to fetch language",
        "INTERNAL_ERROR",
        500,
        error.message
      ));
    }
  }

  //add language api 

/**
 * @swagger
 * /public/languages:
 *   post:
 *     summary: Add a new supported language
 *     description: Creates a new language entry in the system. This is a public API.
 *     tags:
 *       - Languages
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - localeCode
 *               - languageName
 *               - countryName
 *               - countryCode
 *               - flag
 *             properties:
 *               localeCode:
 *                 type: string
 *                 example: en-IN
 *               languageName:
 *                 type: string
 *                 example: English
 *               countryName:
 *                 type: string
 *                 example: India
 *               countryCode:
 *                 type: string
 *                 example: IN
 *               flag:
 *                 type: string
 *                 example: 🇮🇳
 *               isActive:
 *                 type: boolean
 *                 example: true
 *     responses:
 *       201:
 *         description: Language added successfully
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
 *                   example: Language added successfully
 *                 data:
 *                   type: object
 *                   properties:
 *                     locale:
 *                       type: string
 *                       example: en-IN
 *                     language:
 *                       type: string
 *                       example: English
 *                     country:
 *                       type: string
 *                       example: India
 *                     displayName:
 *                       type: string
 *                       example: English (India)
 *                     countryCode:
 *                       type: string
 *                       example: IN
 *                     flag:
 *                       type: string
 *                       example: 🇮🇳
 *       400:
 *         description: Language already exists or invalid input
 *       500:
 *         description: Internal server error
 */

async addLanguage(req: Request, res: Response) {
    try {
        const result = await this.addLanguageHandler.execute(req.body);

        // return res.status(201).json(
        //     success(result, 'Language added successfully')
        return res.status(200).json(success(result, "Language added successfully"));
        // );
    } catch (e: any) {
     
        return res.status(500).json(failure("Failed to add Lanuage ", "internal server error ", 500, e.message
        ));
    }
}

//delete language api 
/**
 * @swagger
 * /public/languages/{id}:
 *   delete:
 *     summary: Delete a language by ID
 *     description: Deletes a supported language using its unique ID. This is a public API.
 *     tags:
 *       - Languages
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: UUID of the language
 *         example: 644fa577-5771-46c1-a09c-0f5d73ebd5d1
 *     responses:
 *       200:
 *         description: Language deleted successfully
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
 *                   example: Language deleted successfully
 *       404:
 *         description: Language not found
 *       500:
 *         description: Internal server error
 */
async deleteLanguage(req: Request, res: Response) {
    try {
        const { id } = req.params;

        const result = await this.deleteLanguageHandler.execute(id);

       return res.status(200).json(success(
        result,
        "Language deleted successfully"
       
        ));
    } catch (e: any) {
       return res.status(500).json(failure(
        "Failed to delete language",
        "internal server error",
        500,
        e.message
       
        ));
    }
}


}
