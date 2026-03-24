import { SeedTimezones } from "../commands/SeedTimezones";
import { TimezoneRepository } from "./../../infrastructure/db/repositories/TimezoneRepository";
import { majorTimeZones } from '../../infrastructure/data/majorTimezones';

export class SeedTimezonesHandler {
  constructor(private readonly timezoneRepository: TimezoneRepository) {}

  async execute(command: SeedTimezones): Promise<void> {
    const existing = await this.timezoneRepository.count();
console.log("------------------", process.env.DB_HOST,"this is count of timezones", existing);

    if (existing > 0) {
      console.log('Timezones already seeded.');
      return;
    }

    await this.timezoneRepository.saveMany(majorTimeZones);

    console.log('Timezones seeded successfully.');
  }
}
