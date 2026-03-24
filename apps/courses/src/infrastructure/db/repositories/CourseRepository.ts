import { BaseRepository } from './BaseRepository';
import { OutboxRepository } from './OutboxRepository';

export class CourseRepository extends BaseRepository {
    constructor(private readonly outboxRepository: OutboxRepository) {
        super();
    }

    async findAll(): Promise<any[]> {
        return this.prisma.course.findMany({
            orderBy: { id: 'desc' }
        });
    }

    async findById(id: string): Promise<any | null> {
        return this.prisma.course.findUnique({ where: { id } });
    }

    // Front-facing query using Prisma (Allowed in Repository)
    async getCatalog() {
        return this.prisma.course.findMany({
            where: { status: 'PUBLISHED' },
            take: 20
        });
    }
}
