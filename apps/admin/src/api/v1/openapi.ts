import swaggerJsdoc from 'swagger-jsdoc';
import * as path from 'path';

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
                    url: `http://localhost:3000/api/v1/${serviceName.toLowerCase()}`,
                    description: 'Local Gateway Proxy',
                },
                {
                    url: `http://localhost:3006/api/v1/${serviceName.toLowerCase()}`,
                    description: 'Local Admin Service',
                },
                {
                    url: `https://api-admin-dev.credalio.org/api/v1/${serviceName.toLowerCase()}`,
                    description: 'Development Admin Service Access',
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
            security: [
  {
    bearerAuth: [],
  },
],
        },
        apis: [
            path.join(__dirname, 'controllers/*.ts').replace(/\\/g, '/'),
            path.join(__dirname, 'dtos/*.ts').replace(/\\/g, '/')
        ],
    };

    return swaggerJsdoc(options);
}
