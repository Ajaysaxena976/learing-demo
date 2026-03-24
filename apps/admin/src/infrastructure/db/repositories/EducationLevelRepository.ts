import { BaseRepository } from './BaseRepository';

export class EducationLevelRepository extends BaseRepository {
    
    async findAllActive() {
        return this.prisma.educationLevel.findMany({
            where: { isActive: true },
            orderBy: { displayOrder: 'asc' },
        });
    }

    async findAll() {
        return this.prisma.educationLevel.findMany({
            orderBy: { displayOrder: 'asc' },
        });
    }
    async findByName(name: string) {
    return this.prisma.educationLevel.findUnique({
        where: { name }
    });
}

async create(name: string) {

    // Prevent duplicate
    const existing = await this.prisma.educationLevel.findUnique({
        where: { name }
    });

    if (existing) {
        throw new Error('Education level already exists');
    }

    // Get last displayOrder
    const last = await this.prisma.educationLevel.findFirst({
        orderBy: { displayOrder: 'desc' },
        select: { displayOrder: true }
    });

    const nextOrder = last ? last.displayOrder + 1 : 1;

    return this.prisma.educationLevel.create({
        data: {
            name,
            displayOrder: nextOrder
        }
    });
}
async findById(id: string) {
    return this.prisma.educationLevel.findUnique({
        where: { id }
    });
}

async deleteById(id: string) {
    return this.prisma.educationLevel.delete({
        where: { id }
    });
}


}