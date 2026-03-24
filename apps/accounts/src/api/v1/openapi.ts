import swaggerJsdoc from 'swagger-jsdoc';
import * as path from 'path';

export function getOpenApiSpec(serviceName: string) {
    const options = {
        definition: {
            openapi: '3.0.0',
            info: {
                title: `Magnum Platforms - ${serviceName}`,
                version: '1.0.0',
                description: `API Documentation for the ${serviceName} microservice.`,
            },
            servers: [
                {
                    url: `http://localhost:3000/api/v1/${serviceName.toLowerCase()}`,
                    description: 'Local Gateway Proxy',
                },
                {
                    url: `http://localhost:4001/api/v1/${serviceName.toLowerCase()}`,
                    description: 'Local Account Service',
                },
                {
                    url: `https://api-account-dev.credalio.org/api/v1/${serviceName.toLowerCase()}`,
                    description: 'Development Service Access',
                },
                {
                    url: `https://api-gateway-dev.credalio.org/api/v1/${serviceName.toLowerCase()}`,
                    description: 'Development Gateway Proxy',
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
        apis: [
            path.join(__dirname, 'openapi.ts').replace(/\\/g, '/'),
            path.join(__dirname, 'controllers/register.controller.ts').replace(/\\/g, '/'),
            path.join(__dirname, 'controllers/login.controller.ts').replace(/\\/g, '/'),
            path.join(__dirname, 'controllers/profile.controller.ts').replace(/\\/g, '/'),
            path.join(__dirname, 'controllers/role.controller.ts').replace(/\\/g, '/'),
            path.join(__dirname, 'controllers/validator-auth.controller.ts').replace(/\\/g, '/'),
            path.join(__dirname, 'dtos/schemas.ts').replace(/\\/g, '/')
        ],
    };

    return swaggerJsdoc(options);
}
