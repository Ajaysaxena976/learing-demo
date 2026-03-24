import * as fs from 'fs';
import * as path from 'path';

const appsDir = path.join(process.cwd(), 'apps');
const excludedApps = ['gateway', 'dr-projection-service'];

async function main() {
    const apps = fs.readdirSync(appsDir).filter(file => {
        return fs.statSync(path.join(appsDir, file)).isDirectory() && !excludedApps.includes(file);
    });

    console.log('Harding Prisma Architecture for ' + apps.length + ' apps...');

    for (const app of apps) {
        const dbDir = path.join(appsDir, app, 'src/infrastructure/db');
        const oldClientPath = path.join(dbDir, 'prisma/client.ts');
        const newPrismaPath = path.join(dbDir, 'prisma.ts');
        const repoDir = path.join(dbDir, 'repositories');

        if (!fs.existsSync(dbDir)) continue;

        // 1. Create Hardened Prisma Singleton
        console.log(`  Harding ${app}/src/infrastructure/db/prisma.ts`);
        const prismaContent = `
import { PrismaClient } from './prisma/generated';
import { Logger } from '@platform/observability';

const logger = new Logger('Prisma-${app}');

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
  log: process.env.NODE_ENV === 'development' ? ['query', 'error', 'warn'] : ['error'],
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
`;
        fs.writeFileSync(newPrismaPath, prismaContent.trim());

        // 2. Remove old client if exists
        if (fs.existsSync(oldClientPath)) {
            fs.unlinkSync(oldClientPath);
        }

        // 3. Create Repositories if they don't exist
        if (!fs.existsSync(repoDir)) {
            fs.mkdirSync(repoDir, { recursive: true });
        }

        // BaseRepository
        const baseRepoContent = `
import { prisma } from '../prisma';

export abstract class BaseRepository {
  protected readonly prisma = prisma;

  /**
   * Universal Transaction Helper
   * Ensures domain writes and outbox writes are atomic.
   */
  protected async executeInTransaction<T>(work: (tx: any) => Promise<T>): Promise<T> {
    return this.prisma.$transaction(work, {
      timeout: 10000, // 10s default timeout
    });
  }
}
`;
        fs.writeFileSync(path.join(repoDir, 'BaseRepository.ts'), baseRepoContent.trim());

        // OutboxRepository
        const outboxRepoContent = `
import { BaseRepository } from './BaseRepository';

export interface OutboxEntry {
  aggregateType: string;
  aggregateId: string;
  eventType: string;
  payload: any;
}

export class OutboxRepository extends BaseRepository {
  async save(entry: OutboxEntry, tx?: any): Promise<void> {
    const client = tx || this.prisma;
    
    await client.outbox.create({
      data: {
        aggregate_type: entry.aggregateType,
        aggregate_id: entry.aggregateId,
        event_type: entry.eventType,
        payload: entry.payload,
        published: false
      }
    });
  }
}
`;
        fs.writeFileSync(path.join(repoDir, 'OutboxRepository.ts'), outboxRepoContent.trim());

        // 4. Update bootstrap.ts imports
        const bootstrapPath = path.join(appsDir, app, 'src/bootstrap.ts');
        if (fs.existsSync(bootstrapPath)) {
            let content = fs.readFileSync(bootstrapPath, 'utf-8');
            content = content.replace(/import { connectPrisma, prisma } from '\.\/infrastructure\/db\/prisma\/client';/g,
                "import { connectPrisma, prisma } from './infrastructure/db/prisma';");
            fs.writeFileSync(bootstrapPath, content);
        }
    }

    console.log('Done.');
}

main();
