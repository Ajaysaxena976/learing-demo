import { CountryRepository } from '../../infrastructure/db/repositories/CountryRepository';

export class CreateCountryHandler {
  constructor(private repo: CountryRepository) {}

  async execute(name: string) {
    // Validate input
    if (!name || name.trim() === '') {
      throw new Error('Country name is required');
    }

    // Check if country already exists
    const existing = await this.repo.findByName(name);
    if (existing) {
      throw new Error('Country already exists');
    }

    // Create country
    const country = await this.repo.create(name);
    
    return {
      id: country.id,
      name: country.name,
      createdAt: country.createdAt
    };
  }
}