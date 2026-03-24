import swaggerJsdoc from 'swagger-jsdoc';
import { Router, Request, Response } from 'express';
import swaggerUi from 'swagger-ui-express';

export interface SwaggerConfig {
    serviceName: string;
    description: string;
    basePath: string;
    controllersPath: string;
}

export function getOpenApiSpec(config: SwaggerConfig) {
    const options = {
        definition: {
            openapi: '3.0.0',
            info: {
                title: `Magnum Platform - ${config.serviceName}`,
                version: '1.0.0',
                description: config.description,
            },
            servers: [
                {
                    url: `http://localhost:3000/api/v1/${config.basePath}`,
                    description: 'Local Gateway Proxy',
                },
                {
                    url: '/',
                    description: 'Direct Service Access',
                }
            ],
            components: {
                securitySchemes: {
                    bearerAuth: {
                        type: 'http',
                        scheme: 'bearer',
                        bearerFormat: 'JWT',
                    },
                },
            },
        },
        apis: [config.controllersPath],
    };

    return swaggerJsdoc(options);
}

export function setupSwagger(router: Router, config: SwaggerConfig) {
    if (process.env['ENABLE_SWAGGER'] === 'false') return;

    const spec = getOpenApiSpec(config);
    router.use('/docs', swaggerUi.serve as any);
    router.get('/docs', swaggerUi.setup(spec) as any);
    router.get('/docs/openapi.json', (req: Request, res: Response) => { res.json(spec); });
}
