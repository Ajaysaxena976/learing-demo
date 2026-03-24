import { PrismaClient } from './prisma/generated';
import { Logger } from '@platform/observability';

const logger = new Logger('Prisma-admin');

declare global {
  var prisma: PrismaClient | undefined;
}

/**
 * Magnum-Grade Prisma Singleton
 * - Kubernetes-safe connection pooling
 * - Safe for Hot-Reloading in Dev
 * - Standardized logging
 */
export const prisma = global.prisma || new PrismaClient({
  log: process.env.PRISMA_LOG_QUERY === 'true' ? ['query', 'error', 'warn'] : ['error', 'warn'],
  errorFormat: 'minimal',
});

if (process.env.NODE_ENV !== 'production') {
  global.prisma = prisma;
}

/**
 * Ensures clean shutdown in Kubernetes (SIGTERM)
 */
async function handleShutdown() {
  logger.info('Shutting down Prisma client...');
  await prisma?.$disconnect();
  // We don't exit(0) here as the bootstrap process should handle its own lifecycle
}

process.on('SIGTERM', handleShutdown);
process.on('SIGINT', handleShutdown);

export async function connectPrisma() {
  try {
    await prisma.$connect();
    logger.info('✅ Prisma connected to Database');
  } catch (error) {
    logger.error('❌ Prisma connection failed', error);
    // Don't kill process immediately, let bootstrap handle it
    throw error;
  }
}

export async function disconnectPrisma() {
  await prisma.$disconnect();
}

export { PrismaClient };