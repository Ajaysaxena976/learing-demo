import { BaseRepository } from './BaseRepository';

export class CountryRepository extends BaseRepository {
  
  /**
   * Find country by ID
   */
  async findById(id: string) {
    return this.prisma.country.findUnique({
      where: { id }
    });
  }

  /**
   * Find country by name
   */
  async findByName(name: string) {
    return this.prisma.country.findUnique({
      where: { name }
    });
  }

  /**
   * Create a new country
   */
  async create(name: string) {
    return this.prisma.country.create({
      data: { name }
    });
  }

  /**
   * Delete country by ID
   */
  async deleteById(id: string) {
    try {
      await this.prisma.country.delete({
        where: { id }
      });
      return true;
    } catch (error) {
      return false;
    }
  }
   async findAll() {
    return this.prisma.country.findMany({
      orderBy: { name: 'asc' },
      select: {
        id: true,
        name: true,
        createdAt: true
      }
    });
  }
}