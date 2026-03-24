import * as fs from 'fs';
import * as path from 'path';

const appsDir = path.join(process.cwd(), 'apps');

const repoTemplates: Record<string, { model: string, aggregate: string, event: string }> = {
    'accounts': { model: 'user', aggregate: 'User', event: 'UserRegistered' },
    'wallet': { model: 'wallet', aggregate: 'Wallet', event: 'BalanceUpdated' },
    'admin': { model: 'policy', aggregate: 'Policy', event: 'PolicyUpdated' },
    'admin-accounts': { model: 'admin', aggregate: 'Admin', event: 'AdminCreated' },
    'admin-wallet': { model: 'pool', aggregate: 'Pool', event: 'PoolDebited' },
    'master-learning': { model: 'course', aggregate: 'Course', event: 'CoursePublished' }
};

async function main() {
    for (const [app, config] of Object.entries(repoTemplates)) {
        const repoDir = path.join(appsDir, app, 'src/infrastructure/db/repositories');
        if (!fs.existsSync(repoDir)) continue;

        const repoName = config.aggregate + 'Repository';
        const fileContent = `
import { BaseRepository } from './BaseRepository';
import { OutboxRepository } from './OutboxRepository';

export class ${repoName} extends BaseRepository {
    constructor(private readonly outboxRepository: OutboxRepository) {
        super();
    }

    async findById(id: string): Promise<any | null> {
        return this.prisma.${config.model}.findUnique({ where: { id } });
    }

    async findByKey(key: string): Promise<any | null> {
        // Some models use 'key' instead of 'id' in domain but maps to 'id' in DB
        return this.prisma.${config.model}.findUnique({ where: { id: key } });
    }

    async save(domainEntity: any): Promise<void> {
        const id = domainEntity.id?.value || domainEntity.id || domainEntity.key;
        
        await this.executeInTransaction(async (tx) => {
            // 1. Persist Domain State
            await tx.${config.model}.upsert({
                where: { id },
                update: this.mapToDb(domainEntity),
                create: { id, ...this.mapToDb(domainEntity) }
            });

            // 2. Persist Outbox Event
            await this.outboxRepository.save({
                aggregateType: '${config.aggregate}',
                aggregateId: id,
                eventType: '${config.event}',
                payload: this.mapToEvent(domainEntity)
            }, tx);
        });
    }

    private mapToDb(entity: any) {
        // Standard mapping for Magnum Audit
        return {
            email: entity.email,
            name: entity.name,
            title: entity.title,
            status: entity.status,
            balance: entity.balance,
            rules: entity.rules
        };
    }

    private mapToEvent(entity: any) {
        return {
            ...this.mapToDb(entity),
            id: entity.id?.value || entity.id || entity.key,
            occurredAt: new Date().toISOString()
        };
    }
}
`;
        fs.writeFileSync(path.join(repoDir, repoName + '.ts'), fileContent.trim());
        console.log(`Generated ${repoName} for ${app}`);
    }
}

main();
