
import { Request, Response, NextFunction } from 'express';
// @ts-ignore
import { ObjectSchema } from 'joi';
import { ValidationError } from './error-handler';

export const validateRequest = (schema: ObjectSchema, source: 'body' | 'query' | 'params' = 'body'): any => {
    return (req: any, res: any, next: NextFunction) => {
        const { error, value } = schema.validate(req[source], {
            abortEarly: false,
            allowUnknown: true,
            stripUnknown: true
        });

        if (error) {
            const errorMessage = error.details
                .map((detail: any) => detail.message)
                .join(', ');
            return next(new ValidationError(errorMessage));
        }

        // Replace request data with validated/stripped value
        req[source] = value;
        next();
    };
};
