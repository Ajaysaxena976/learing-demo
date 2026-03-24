
import { Request, Response, NextFunction } from 'express';
import { Logger } from './logger';
import { failure } from '@platform/types';

export class AppError extends Error {
    constructor(
        public readonly statusCode: number,
        public override readonly message: string,
        public readonly code?: string
    ) {
        super(message);
        Object.setPrototypeOf(this, new.target.prototype);
    }
}



export class ValidationError extends AppError {
    constructor(message: string) {
        super(400, message, 'VALIDATION_ERROR');
    }
}

export class NotFoundError extends AppError {
    constructor(message: string) {
        super(404, message, 'NOT_FOUND');
    }
}

export class UnauthorizedError extends AppError {
    constructor(message: string = 'Unauthorized') {
        super(401, message, 'UNAUTHORIZED');
    }
}

export const asyncHandler = (fn: (req: Request, res: Response, next: NextFunction) => Promise<any>) =>
    (req: Request, res: Response, next: NextFunction) => {
        Promise.resolve(fn(req, res, next)).catch(next);
    };


export const globalErrorHandler = (logger: Logger) => (err: Error, req: Request, res: Response, next: NextFunction) => {
    let statusCode = 500;
    let message = 'Internal Server Error';
    let code = 'INTERNAL_ERROR';

    if (err instanceof AppError) {
        statusCode = err.statusCode;
        message = err.message;
        code = err.code || code;
    } else if ((err as any).statusCode) {
        // Handle dynamic errors that have a statusCode property
        statusCode = (err as any).statusCode;
        message = err.message;
        code = (err as any).code || 'ERROR';
    } else {
        logger.error(`[Unhandled Error] ${err.message}`, { stack: err.stack });
    }

    res.status(statusCode).json(failure(message, code, statusCode, undefined, process.env['NODE_ENV'] === 'development' ? err.stack : undefined));
};
