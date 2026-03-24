import * as fs from 'fs';
import * as path from 'path';

const appsDir = path.join(process.cwd(), 'apps');
const excludedApps = ['gateway', 'dr-projection-service'];

// Schema Template
const getSchema = (serviceName: string) => `
datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

generator client {
  provider = "prisma-client-js"
  output   = "./generated"
}

model Outbox {
  id            String   @id @default(uuid())
  aggregate_type String
  aggregate_id   String
  event_type     String
  payload        Json
  metadata       Json?
  published      Boolean  @default(false)
  created_at     DateTime @default(now())

  @@index([published, created_at])
  @@map("outbox")
}

model ConsumerOffsets {
  topic     String
  partition Int
  offset    BigInt
  updated_at DateTime @default(now())

  @@id([topic, partition])
  @@map("consumer_offsets")
}

// Add domain specific models below
`;

// Client Template
const getClient = () => `
import { PrismaClient } from './generated';

declare global {
  var prisma: PrismaClient | undefined;
}

// Singleton pattern
export const prisma = global.prisma || new PrismaClient({
  log: process.env.NODE_ENV === 'development' ? ['query', 'error', 'warn'] : ['error'],
});

if (process.env.NODE_ENV !== 'production') {
  global.prisma = prisma;
}

export async function connectPrisma() {
  await prisma.$connect();
}

export async function disconnectPrisma() {
  await prisma.$disconnect();
}
`;

// Index Template
const getIndex = () => `
export * from './client';
`;

// Transaction Helper Template
const getTransactionHelper = () => `
// Helper to execute transactions
import { PrismaClient } from './../prisma/generated';

declare type PrismaTransaction = Omit<
  PrismaClient,
  '$connect' | '$disconnect' | '$on' | '$transaction' | '$use' | '$extends'
>;

export async function executeInTransaction<T>(
  prisma: PrismaClient,
  fn: (tx: PrismaTransaction) => Promise<T>
): Promise<T> {
  return prisma.$transaction(async (tx) => {
    return await fn(tx as unknown as PrismaTransaction);
  });
}
`;

async function main() {
    if (!fs.existsSync(appsDir)) {
        console.error('Apps directory not found');
        process.exit(1);
    }

    const apps = fs.readdirSync(appsDir).filter(file => {
        return fs.statSync(path.join(appsDir, file)).isDirectory() && !excludedApps.includes(file);
    });

    console.log('Found ' + apps.length + ' apps to process: ' + apps.join(', '));

    for (const app of apps) {
        console.log('Processing ' + app + '...');
        const appDir = path.join(appsDir, app, 'src', 'infrastructure', 'db');
        const prismaDir = path.join(appDir, 'prisma');
        const reposDir = path.join(appDir, 'repositories');
        const utilsDir = path.join(appDir, 'utils');

        // Create directories
        if (!fs.existsSync(prismaDir)) fs.mkdirSync(prismaDir, { recursive: true });
        if (!fs.existsSync(reposDir)) fs.mkdirSync(reposDir, { recursive: true });
        if (!fs.existsSync(utilsDir)) fs.mkdirSync(utilsDir, { recursive: true });

        // 1. Write schema.prisma
        const schemaPath = path.join(prismaDir, 'schema.prisma');
        if (!fs.existsSync(schemaPath)) {
            fs.writeFileSync(schemaPath, getSchema(app));
            console.log('  Created schema.prisma for ' + app);
        } else {
            console.log('  Skipping schema.prisma for ' + app + ' (already exists)');
        }

        // 2. Write client.ts
        fs.writeFileSync(path.join(prismaDir, 'client.ts'), getClient());
        console.log('  Created client.ts for ' + app);

        // 3. Write index.ts
        fs.writeFileSync(path.join(prismaDir, 'index.ts'), getIndex());
        console.log('  Created index.ts for ' + app);

        // 4. Write transaction helper
        fs.writeFileSync(path.join(utilsDir, 'transaction.ts'), getTransactionHelper());
        console.log('  Created transaction helper for ' + app);

        // 5. Create migrations folder
        const migrationsDir = path.join(prismaDir, 'migrations');
        if (!fs.existsSync(migrationsDir)) fs.mkdirSync(migrationsDir, { recursive: true });
    }

    console.log('Done.');
}

main().catch(console.error);
