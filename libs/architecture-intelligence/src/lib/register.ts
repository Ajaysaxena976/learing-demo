
import { Express } from 'express';
import { registerArchitectureRoutes } from './routes';
import { ArchitectureOptions } from './types';

/**
 * Registers Architecture Intelligence routes (/(__arch/*)
 * 
 * AUTOMATIC SAFETY LOCK:
 * - Disabled in PRODUCTION
 * - Disabled in STAGING
 * - Enabled only if NODE_ENV=development OR ARCH_DEBUG=true
 */
export function registerArchitecture(app: Express, options: ArchitectureOptions) {
    const isProd = process.env['NODE_ENV'] === 'production';
    const isStaging = process.env['NODE_ENV'] === 'staging';
    const isDev = process.env['NODE_ENV'] === 'development';
    const isDebug = process.env['ARCH_DEBUG'] === 'true';


    // Safety: Explicitly Disabled in Prod/Staging unless STRICTLY forced (which we generally shouldn't allowing easily)
    // Actually user said: "routes must NEVER be enabled in prod or staging"
    if (isProd || isStaging) {
        // Absolute safety lock
        return;
    }

    // Default to enabled in Dev, or if Debug is true
    const shouldEnable = isDev || isDebug || options.enabled;

    if (!shouldEnable) {
        return;
    }

    // Delegate to the routes implementation
    registerArchitectureRoutes(app, {
        ...options,
        enabled: true // We already checked, so force enable down stream
    });

    console.log(`[Architecture] 🏛️  Introspection Active: /__arch/explain?service=${options.serviceName}`);
}
