import { BaseRepository } from './BaseRepository';


export class YearsOfExperienceRepository extends BaseRepository {
    async findAll() {
        return this.prisma.yearsOfExperience.findMany({
            orderBy: { createdAt: 'desc' }
        });
    }

    async findById(id: string) {
        return this.prisma.yearsOfExperience.findUnique({
            where: { id }
        });
    }

    async findByName(name: string) {
        return this.prisma.yearsOfExperience.findUnique({
            where: { name }
        });
    }

    async create(name: string) {
        return this.prisma.yearsOfExperience.create({
            data: { name }
        });
    }

  async deleteById(id: string) {
    try {
        await this.prisma.yearsOfExperience.delete({
            where: { id }
        });
        return true;
    } catch {
        return false;
    }
}

    async count() {
        return this.prisma.yearsOfExperience.count();
    }
}