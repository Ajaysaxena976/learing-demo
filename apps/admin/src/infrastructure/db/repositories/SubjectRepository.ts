import { BaseRepository } from './BaseRepository';

export class SubjectRepository extends BaseRepository {

    async findAll() {
        return this.prisma.subject.findMany({
            orderBy: { createdAt: 'desc' },
            select: {
                id: true,
                name: true,
                createdAt: true
            }
        });
    }

    async findByName(name: string) {
        return this.prisma.subject.findUnique({
            where: { name }
        });
    }

    async count() {
        return this.prisma.subject.count();
    }

async create(name: string) {
    return this.prisma.subject.create({
        data: { name }
    });
}

async findById(id: string) {
    return this.prisma.subject.findUnique({
        where: { id }
    });
}

async deleteById(id: string) {
    return this.prisma.subject.delete({
        where: { id }
    });
}


}
