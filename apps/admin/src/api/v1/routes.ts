import { Router, Request, Response } from 'express';
import { UpdatePolicyController } from './controllers/update-policy.controller';

import swaggerUi from 'swagger-ui-express';
import { getOpenApiSpec } from './openapi';
import { TimezoneController } from './controllers/timezone.controller';




const timezoneController = new TimezoneController();

const router = Router();

// Documentation
if (process.env.ENABLE_SWAGGER !== 'false') {
    const spec = getOpenApiSpec('Admin');
    router.use('/docs', swaggerUi.serve);
    router.get('/docs', swaggerUi.setup(spec));
    router.get('/docs/openapi.json', (req: Request, res: Response) => {
        res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
        res.setHeader('Pragma', 'no-cache');
        res.setHeader('Expires', '0');
        res.json(spec);
    });
}

// Mock dependencies
const controller = new UpdatePolicyController({} as any);

router.patch('/policies', (req: Request, res: Response, next: any) => controller.handle(req, res, next));


// Get All Timezones
router.get(
  '/timezones',
  (req: Request, res: Response, next: any) =>
    timezoneController.getAll(req, res, next)
);

import { LastEducationController } from './controllers/LastEducationController';


const lastEducationController = new LastEducationController();


// Add this route
router.get('/last-education', (req: Request, res: Response) => 
    lastEducationController.getLastEducation(req, res)
);

//add last educaion
router.post(
  '/last-education',
  (req: Request, res: Response) =>
    lastEducationController.addLastEducation(req, res)
);

//delete last education 
router.delete(
  '/last-education/:id',
  (req: Request, res: Response) =>
    lastEducationController.deleteLastEducation(req, res)
);







// Public skills endpoints (no /super-auth prefix)
import { SkillController } from '../../api/v1/controllers/SkillController';
import { CountryCodeController } from './controllers/CountryCodeController';


const skillController = new SkillController();  // ✅ Create instance

router.get('/skills', (req: Request, res: Response) => 
    skillController.getAllSkills(req, res)  // ✅ Now methods exist
);

router.post('/skills', (req: Request, res: Response) => 
    skillController.addSkill(req, res)
);

router.delete('/skills/:id', (req: Request, res: Response) => 
    skillController.deleteSkill(req, res)
);


import { SubjectController } from './controllers/subject.controller';
import { DocumentTypeController } from './controllers/DocumentTypeController';





const subjectController = new SubjectController();

router.get('/subjects', (req, res) =>
    subjectController.getAllSubjects(req, res)
);

router.post(
  '/subjects',
  (req: Request, res: Response) =>
    subjectController.addSubject(req, res)
);

router.delete(
  '/subjects/:id',
  (req: Request, res: Response) =>
    subjectController.deleteSubject(req, res)
);

//documentType routes



const documentTypeController = new DocumentTypeController();


// Public routes (no authentication required)
router.get('/document-types/get-all', documentTypeController.getAll.bind(documentTypeController));
router.post('/document-types/create', documentTypeController.create.bind(documentTypeController));
router.delete('/document-types/delete/:id', documentTypeController.delete.bind(documentTypeController));



//language api 
import { LanguageRepository } from '../../infrastructure/db/repositories/LanguageRepository';
import { GetSupportedLanguagesHandler } from '../../application/handlers/GetSupportedLanguagesHandler';
import { AddLanguageHandler } from '../../application/handlers/AddLanguageHandler';
import { DeleteLanguageHandler } from '../../application/handlers/DeleteLanguageHandler';
import { LanguagesController } from './controllers/languages.controller';
import { CountryController } from './controllers/CountryController';
import { GetAllCountriesHandler } from '../../application/handlers/GetAllCountriesHandler';

import { DeleteCountryHandler } from '../../application/handlers/DeleteCountryHandler';
import { CreateCountryHandler } from '../../application/handlers/CreateCountryHandler';
import { CountryRepository } from '../../infrastructure/db/repositories/CountryRepository';
import { YearsOfExperienceRepository } from '../../infrastructure/db/repositories/YearsOfExperienceRepository';
import { YearsOfExperienceController } from './controllers/YearsOfExperienceController';

const languageRepository = new LanguageRepository();
const handler = new GetSupportedLanguagesHandler(languageRepository);
const addHandler = new AddLanguageHandler(languageRepository);






const deleteHandler = new DeleteLanguageHandler(languageRepository);
const languageController = new LanguagesController(handler, addHandler, deleteHandler);

router.get('/public/languages', (req: Request, res: Response) => languageController.getSupportedLanguages(req, res));
router.post('/public/languages', (req: Request, res: Response) =>
    languageController.addLanguage(req, res)
);
router.delete('/public/languages/:id', (req: Request, res: Response) =>
    languageController.deleteLanguage(req, res)
);



const countryCodeController = new CountryCodeController();

// Public route - No auth middleware
router.get('/public/country-codes', (req, res) => 
    countryCodeController.getPublicCountryCodes(req, res)
);

const repo = new CountryRepository();
const getAllHandler = new GetAllCountriesHandler(repo);
const deleteHandlerCountry = new DeleteCountryHandler(repo);
const createHandler = new CreateCountryHandler(repo);
const countryController = new CountryController(getAllHandler, deleteHandlerCountry, createHandler);


const repoExperience = new YearsOfExperienceRepository();
const controllerExperience = new YearsOfExperienceController(repoExperience);

// Public routes (no authentication required)
router.get('/years-of-experience', (req, res) => controllerExperience.getAll(req, res));
router.post('/years-of-experience', (req, res) => controllerExperience.create(req, res));
router.delete('/years-of-experience/:id', (req, res) => controllerExperience.delete(req, res));

//all country 
router.get('/public/all-country', (req, res) => countryController.getAllCountries(req, res));
router.delete('/public/all-country/:id',  (req, res) => countryController.deleteCountry(req, res));
router.post('/public/all-country',(req, res) => countryController.createHandler(req, res));



export default router;

export { router as routes };
