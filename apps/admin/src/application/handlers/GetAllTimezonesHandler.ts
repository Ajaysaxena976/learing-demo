import { TimezoneRepository } from '../../infrastructure/db/repositories/TimezoneRepository';

export class GetAllTimezonesHandler {
  constructor(private readonly timezoneRepository: TimezoneRepository) {}

  async execute() {
    const timezones = await this.timezoneRepository.findAllActive();
    return timezones.map(tz => ({
      id: tz.id,
      value: tz.city,
      label: this.formatLabel(tz),
      display:tz.display
    }));
  }

  private formatLabel(tz: any): string {
    const sign = tz.offset >= 0 ? '+' : '-';
    const absOffset = Math.abs(tz.offset);

    const hours = Math.floor(absOffset);
    const minutes = (absOffset % 1) * 60;

    const formattedOffset =
      `${sign}${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`;

    return `${tz.city}, ${tz.region}, ${tz.country} ( GMT ${formattedOffset} )`;
  }
}
