import { CountryRepository } from "../../infrastructure/db/repositories/CountryRepository";


export class GetAllCountriesHandler {
  constructor(private repo: CountryRepository) {}

  async execute() {
    const countries = await this.repo.findAll();
    return countries.map(c => ({
      id: c.id,
      name: c.name
    }));
  }
}