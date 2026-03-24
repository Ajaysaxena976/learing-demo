import { BaseRepository } from './BaseRepository';
import { OutboxRepository } from './OutboxRepository';

export class CourseRepository extends BaseRepository {
    constructor(private readonly outboxRepository: OutboxRepository) {
        super();
    }

    async findById(id: string): Promise<any | null> {
        return this.prisma.course.findUnique({ where: { id } });
    }

    async findByKey(key: string): Promise<any | null> {
        // Some models use 'key' instead of 'id' in domain but maps to 'id' in DB
        return this.prisma.course.findUnique({ where: { id: key } });
    }

    async save(domainEntity: any): Promise<void> {
        const id = domainEntity.id?.value || domainEntity.id || domainEntity.key;
        
        await this.executeInTransaction(async (tx) => {
            // 1. Persist Domain State
            await tx.course.upsert({
                where: { id },
                update: this.mapToDb(domainEntity),
                create: { id, ...this.mapToDb(domainEntity) }
            });

            // 2. Persist Outbox Event
            await this.outboxRepository.save({
                aggregateType: 'Course',
                aggregateId: id,
                eventType: 'CoursePublished',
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
