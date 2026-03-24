import { CountryRepository } from "../../infrastructure/db/repositories/CountryRepository";


export class DeleteCountryHandler {
  constructor(private repo: CountryRepository) {}

  async execute(id: string) {
    // Check if country exists
    const existing = await this.repo.findById(id);
    if (!existing) {
      throw new Error('Country not found');
    }

    // Delete country
    const deleted = await this.repo.deleteById(id);
    if (!deleted) {
      throw new Error('Failed to delete country');
    }

    return { id, name: existing.name, deleted: true };
  }
}