import swaggerJsdoc from 'swagger-jsdoc';

export function getOpenApiSpec(serviceName: string) {
    const options = {
        definition: {
            openapi: '3.0.0',
            info: {
                title: `Magnum Platform - ${serviceName}`,
                version: '1.0.0',
                description: `API Documentation for the ${serviceName} microservice.`,
            },
            servers: [
                {
                    url: `http://localhost:3000/api/v1/master-learning`,
                    description: 'Local Gateway Proxy',
                },
                {
                    url: `http://localhost:3003/api/v1/master-learning`,
                    description: 'Local Master Learning Service',
                },
                {
                    url: 'https://api-master-learning-dev.credalio.org/api/v1/master-learning',
                    description: 'Development Service Access',
                },
                {
                    url: 'https://api-gateway-dev.credalio.org/api/v1/master-learning',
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
            `./apps/master-learning/src/api/v1/controllers/*.ts`,
            `./apps/master-learning/src/api/v1/dtos/schemas.ts`
        ],
    };

    return swaggerJsdoc(options);
}
