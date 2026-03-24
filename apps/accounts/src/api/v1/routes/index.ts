import { Router } from 'express';
import swaggerUi from 'swagger-ui-express';
import { getOpenApiSpec } from '../openapi';
import { authRoutes } from './auth.routes';
import { instituteRoutes } from './institute.routes';
import { profileRoutes } from './profile.routes';
import { validatorAuthRoutes } from './validator-auth.routes';

const router = Router();

// 1. Swagger Documentation
if (process.env.ENABLE_SWAGGER !== 'false') {
    // Serve openapi.json — computed fresh on each request (no-cache, bypasses ts-node module cache)
    router.get('/docs/openapi.json', (req, res) => {
        const spec = getOpenApiSpec('Accounts');
        res.setHeader('Content-Type', 'application/json');
        res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
        res.setHeader('Pragma', 'no-cache');
        res.setHeader('Expires', '0');
        res.send(spec);
    });

    const openApiSpec = getOpenApiSpec('Accounts');
    router.use('/docs', swaggerUi.serve);
    router.get('/docs', swaggerUi.setup(openApiSpec, {
        swaggerOptions: {
            url: '/api/v1/accounts/docs/openapi.json',
        },
        customCss: '.swagger-ui .topbar { display: none }',
        customSiteTitle: "Magnum Accounts API"
    }));
}

// 2. Mount Routes
router.use(authRoutes);
router.use(instituteRoutes);
router.use(profileRoutes);
router.use(validatorAuthRoutes);

export { router as routes };
