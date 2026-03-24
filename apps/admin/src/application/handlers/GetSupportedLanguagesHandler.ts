import { LanguageRepository } from "../../infrastructure/db/repositories/LanguageRepository";


export class GetSupportedLanguagesHandler {
  constructor(private readonly repo: LanguageRepository) {}

  async execute() {
    const languages = await this.repo.findAllActive();

    return languages.map(lang => ({
      id: lang.id,
      locale: lang.localeCode,
      language: lang.languageName,
      country: lang.countryName,
      displayName: `${lang.languageName} (${lang.countryName})`,
      countryCode: lang.countryCode,
      flag: lang.flag,
    }));
  }
}
