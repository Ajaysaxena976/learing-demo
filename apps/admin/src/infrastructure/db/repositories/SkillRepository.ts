import { BaseRepository } from './BaseRepository';

export class SkillRepository extends BaseRepository {
    
    // Get all skills (most recent first)
   async findAll() {
    try {
      const skills = await this.prisma.skill.findMany({
        orderBy: {
          name: 'asc'
        }
      });
      return skills;
    } catch (error) {
      console.error('Repository error:', error);
      return [];
    }
  }

    // Find by name
   async findByName(search: string) {
    return await this.prisma.skill.findMany({
        where: {
            name: {
                startsWith: search,
                mode: 'insensitive' // Case-insensitive search
            }
        },
        orderBy: {
            name: 'asc'
        }
    });
}

    // Count total skills
    async count() {
        return this.prisma.skill.count();
    }

    // Create skill
    async create(name: string) {
        return this.prisma.skill.create({
            data: {
                name,
            }
        });
    }

    // Delete by name
    async deleteById(id: string) {
        try {
            await this.prisma.skill.delete({
                where: { id }
            });
            return true;
        } catch {
            return false;
        }
    }

    async findById(id: string) {
    return this.prisma.skill.findUnique({
        where: { id },
        select: {
            id: true,
            name: true,
            createdAt: true
        }
    });
}

}