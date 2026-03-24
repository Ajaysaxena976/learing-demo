
import express from 'express';
import { createProxyMiddleware } from 'http-proxy-middleware';
import cors from 'cors';
import helmet from 'helmet';
import crypto from 'crypto';

// Config
import { SERVICE_MAP } from './service-map';

// Middleware
import {
    userAuthMiddleware,
    adminAuthMiddleware,
    studentAuthMiddleware,
    teacherAuthMiddleware,
    instituteAuthMiddleware,
    validatorAuthMiddleware
} from './middleware/auth';
import { globalLimiter } from './middleware/rate-limit';
import { loggingMiddleware } from './middleware/logging';

// Routes
import { healthRouter } from './health';

import swaggerUi from 'swagger-ui-express';

export function createApp() {
    const app = express();

    // 1. Global Security & Logging
    const isProduction = process.env.NODE_ENV === 'production';
    app.use(helmet({
        contentSecurityPolicy: {
            directives: {
                ...helmet.contentSecurityPolicy.getDefaultDirectives(),
                // Only upgrade requests in production; allow HTTP in dev/testing
                "upgrade-insecure-requests": isProduction ? [] : null,
            },
        },
        // HSTS is a high-security header that requires a Domain + SSL certificate.
        // We enable it in Production, but disable it in Dev to avoid locking out raw IP access.
        hsts: isProduction ? { maxAge: 31536000, includeSubDomains: true, preload: true } : false,
        xFrameOptions: { action: 'sameorigin' },
        xContentTypeOptions: true,
        dnsPrefetchControl: { allow: false },
    }));
    // 2. Strict CORS Configuration
    const allowedOrigins = [
        'http://localhost:4200', // Local Dev
        'http://127.0.0.1:4200',  // Local Dev
        process.env.FRONTEND_URL, // Production Frontend (from .env)
    ].filter(Boolean) as string[];

    app.use(cors({
        origin: (origin, callback) => {
            // Allow requests with no origin (like mobile apps or curl)
            if (!origin) return callback(null, true);

            if (allowedOrigins.indexOf(origin) !== -1 || !isProduction) {
                callback(null, true);
            } else {
                callback(new Error('Formidable Security Alert: CORS policy blocked this origin.'));
            }
        },
        methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
        allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With', 'X-API-Version', 'X-Correlation-ID'],
        credentials: true,
        maxAge: 86400 // Cache CORS preflight for 24 hours
    }));
    app.options('*', cors()); // Pre-flight protection

    app.use(loggingMiddleware);
    app.use(globalLimiter);

    // 2. Health Checks (No Auth)
    app.use('/health', healthRouter);

    // 2.5 Aggregated Documentation
    if (process.env.ENABLE_SWAGGER !== 'false') {
        const swaggerOptions = {
            explorer: true,
            swaggerOptions: {
                urls: [
                    { url: '/api/v1/accounts/docs/openapi.json', name: 'Accounts' },
                    { url: '/api/v1/courses/docs/openapi.json', name: 'Courses' },
                    { url: '/api/v1/admin-accounts/docs/openapi.json', name: 'Admin Accounts' },
                    { url: '/api/v1/admin/docs/openapi.json', name: 'Admin Service' },
                    { url: '/api/v1/master-learning/docs/openapi.json', name: 'Master Learning' },
                    { url: '/api/v1/notification/docs/openapi.json', name: 'Notification Service' },
                ]
            }
        };
        app.use('/docs', swaggerUi.serve, swaggerUi.setup(null as any, swaggerOptions));
    }

    // 3. Authenticated Proxy Routes

    const proxyOptions = (target: string) => ({
        target,
        changeOrigin: true,
        proxyTimeout: 30000,
        timeout: 30000,
        onProxyReq: (proxyReq: any, req: any) => {
            // Enforce Versioning & Tracing
            proxyReq.setHeader('X-API-Version', 'v1');
            proxyReq.setHeader('X-Correlation-ID', req.headers['x-correlation-id'] || crypto.randomUUID());
        },
        onError: (err: any, req: any, res: any) => {
            console.error(`[Gateway Proxy Error] Target: ${target}`, err);
            res.status(504).json({
                error: 'Upstream Service Unavailable',
                code: 'GATEWAY_TIMEOUT'
            });
        }
    });

    // 5. Versioning Guard
    app.use('/api', (req, res, next) => {
        if (!req.path.startsWith('/v1/')) {
            return res.status(404).json({ error: 'API Version Required', message: 'Use /api/v1/...' });
        }
        next();
    });

    // 6. Proxy Routes

    // --- PUBLIC DOCUMENTATION JSON ---
    app.use('/api/v1/accounts/docs', createProxyMiddleware(proxyOptions(SERVICE_MAP.ACCOUNTS)));
    app.use('/api/v1/courses/docs', createProxyMiddleware(proxyOptions(SERVICE_MAP.COURSES)));
    app.use('/api/v1/admin-accounts/docs', createProxyMiddleware(proxyOptions(SERVICE_MAP.ADMIN_ACCOUNTS)));
    app.use('/api/v1/admin/docs', createProxyMiddleware(proxyOptions(SERVICE_MAP.ADMIN)));
    app.use('/api/v1/master-learning/docs', createProxyMiddleware(proxyOptions(SERVICE_MAP.MASTER_LEARNING)));
    app.use('/api/v1/notification/docs', createProxyMiddleware(proxyOptions(SERVICE_MAP.NOTIFICATION)));

    // --- ACCOUNTS SERVICE ---
    // Public Auth & Verification
    app.use('/api/v1/accounts/initiate-verify', createProxyMiddleware(proxyOptions(SERVICE_MAP.ACCOUNTS)));
    app.use('/api/v1/accounts/verify-email', createProxyMiddleware(proxyOptions(SERVICE_MAP.ACCOUNTS)));
    app.use('/api/v1/accounts/login', createProxyMiddleware(proxyOptions(SERVICE_MAP.ACCOUNTS)));

    // Public Role Registrations
    app.use('/api/v1/accounts/student/register', createProxyMiddleware(proxyOptions(SERVICE_MAP.ACCOUNTS)));
    app.use('/api/v1/accounts/student/login', createProxyMiddleware(proxyOptions(SERVICE_MAP.ACCOUNTS)));
    app.use('/api/v1/accounts/teacher/register', createProxyMiddleware(proxyOptions(SERVICE_MAP.ACCOUNTS)));
    app.use('/api/v1/accounts/teacher/login', createProxyMiddleware(proxyOptions(SERVICE_MAP.ACCOUNTS)));
    app.use('/api/v1/accounts/institute/register', createProxyMiddleware(proxyOptions(SERVICE_MAP.ACCOUNTS)));
    app.use('/api/v1/accounts/institute/login', createProxyMiddleware(proxyOptions(SERVICE_MAP.ACCOUNTS)));
    app.use('/api/v1/accounts/institute/staff/login', createProxyMiddleware(proxyOptions(SERVICE_MAP.ACCOUNTS)));
    app.use('/api/v1/accounts/validator/register', createProxyMiddleware(proxyOptions(SERVICE_MAP.ACCOUNTS)));
    app.use('/api/v1/accounts/validator/login', createProxyMiddleware(proxyOptions(SERVICE_MAP.ACCOUNTS)));
    app.use('/api/v1/accounts/web3/register', createProxyMiddleware(proxyOptions(SERVICE_MAP.ACCOUNTS)));
    app.use('/api/v1/accounts/web3/login', createProxyMiddleware(proxyOptions(SERVICE_MAP.ACCOUNTS)));

    // Validator Public Verification Routes (NO AUTH — must be before the protected /validator catch-all)
    app.use('/api/v1/accounts/validator/initiate-verify', createProxyMiddleware(proxyOptions(SERVICE_MAP.ACCOUNTS)));
    app.use('/api/v1/accounts/validator/verify-email', createProxyMiddleware(proxyOptions(SERVICE_MAP.ACCOUNTS)));
    app.use('/api/v1/accounts/validator/nomination', createProxyMiddleware(proxyOptions(SERVICE_MAP.ACCOUNTS)));

    // Role-Specific Protected Paths (Strict Enforcement at Gateway)
    app.use('/api/v1/accounts/student', studentAuthMiddleware, createProxyMiddleware(proxyOptions(SERVICE_MAP.ACCOUNTS)));
    app.use('/api/v1/accounts/teacher', teacherAuthMiddleware, createProxyMiddleware(proxyOptions(SERVICE_MAP.ACCOUNTS)));
    app.use('/api/v1/accounts/institute', instituteAuthMiddleware, createProxyMiddleware(proxyOptions(SERVICE_MAP.ACCOUNTS)));
    app.use('/api/v1/accounts/validator', validatorAuthMiddleware, createProxyMiddleware(proxyOptions(SERVICE_MAP.ACCOUNTS)));

    // General Accounts (Catch-all protected)
    app.use('/api/v1/accounts', userAuthMiddleware, createProxyMiddleware(proxyOptions(SERVICE_MAP.ACCOUNTS)));

    // --- ADMIN-ACCOUNTS SERVICE ---
    // Public Admin Auth
    app.use('/api/v1/admin-accounts/super-auth', createProxyMiddleware(proxyOptions(SERVICE_MAP.ADMIN_ACCOUNTS)));
    app.use('/api/v1/admin-accounts/admins', createProxyMiddleware(proxyOptions(SERVICE_MAP.ADMIN_ACCOUNTS)));
    app.use('/api/v1/admin-accounts/login', createProxyMiddleware(proxyOptions(SERVICE_MAP.ADMIN_ACCOUNTS)));
    app.use('/api/v1/admin-accounts/public', createProxyMiddleware(proxyOptions(SERVICE_MAP.ADMIN_ACCOUNTS)));

    // Public Nominations Routes (NO AUTH — must be before protected catch-all)
    app.use('/api/v1/admin-accounts/nominations', createProxyMiddleware(proxyOptions(SERVICE_MAP.ADMIN_ACCOUNTS)));

    // Protected catch-all for admin-accounts
    app.use('/api/v1/admin-accounts', adminAuthMiddleware, createProxyMiddleware(proxyOptions(SERVICE_MAP.ADMIN_ACCOUNTS)));

//last education proxy rute 
//   app.use('/api/v1/admin/last-education', createProxyMiddleware(proxyOptions(SERVICE_MAP.ADMIN)));

//   app.use('/api/v1/admin/skills', 
//         createProxyMiddleware(proxyOptions(SERVICE_MAP.ADMIN))
//     );
//last education proxy rute 
  app.use('/api/v1/admin/last-education', createProxyMiddleware(proxyOptions(SERVICE_MAP.ADMIN)));

  app.use('/api/v1/admin/skills', 
        createProxyMiddleware(proxyOptions(SERVICE_MAP.ADMIN))
    );

   



    //public api for subjects 
    // PUBLIC Subjects API
    app.use('/api/v1/admin/subjects', createProxyMiddleware(proxyOptions(SERVICE_MAP.ADMIN)));


    // Public Timezones
    app.use('/api/v1/admin/timezones', createProxyMiddleware(proxyOptions(SERVICE_MAP.ADMIN)));

    //public route for document type 
    // Document type public endpoints
    app.use('/api/v1/admin/document-types/get-all', createProxyMiddleware(proxyOptions(SERVICE_MAP.ADMIN)));

    app.use('/api/v1/admin/document-types/create', createProxyMiddleware(proxyOptions(SERVICE_MAP.ADMIN)));

    app.use('/api/v1/admin/document-types/delete', createProxyMiddleware(proxyOptions(SERVICE_MAP.ADMIN)));


    //language api  
    app.use('/api/v1/admin/public/languages',
        createProxyMiddleware(proxyOptions(SERVICE_MAP.ADMIN))
    );

// Public Country Codes
app.use('/api/v1/admin/public/country-codes',
    createProxyMiddleware(proxyOptions(SERVICE_MAP.ADMIN))
);

//get all country route
app.use('/api/v1/admin/public/all-country', createProxyMiddleware(proxyOptions(SERVICE_MAP.ADMIN)));
 app.use('/api/v1/admin/years-of-experience', createProxyMiddleware(proxyOptions(SERVICE_MAP.ADMIN)));

 
        // ADMIN (Protected)
        app.use('/api/v1/admin',
            adminAuthMiddleware,
            createProxyMiddleware(proxyOptions(SERVICE_MAP.ADMIN))
        );

        // MASTER LEARNING (Protected)
        app.use('/api/v1/master-learning',
            adminAuthMiddleware,
            createProxyMiddleware(proxyOptions(SERVICE_MAP.MASTER_LEARNING))
        );

  
        //  app.use('/api/v1/master-learning',
            
        //     createProxyMiddleware(proxyOptions(SERVICE_MAP.MASTER_LEARNING))
        // );

      // --- COURSES SERVICE ---
    app.use('/api/v1/courses', userAuthMiddleware, createProxyMiddleware(proxyOptions(SERVICE_MAP.COURSES)));
    
    
    // --- NOTIFICATION SERVICE ---
    app.use('/api/v1/notification', userAuthMiddleware, createProxyMiddleware(proxyOptions(SERVICE_MAP.NOTIFICATION)));

        return app;
    }
