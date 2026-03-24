import { LanguageRepository } from "../../infrastructure/db/repositories/LanguageRepository";


export class AddLanguageHandler {
    constructor(private repo: LanguageRepository) {}

    async execute(data: {
        localeCode: string;
        languageName: string;
        countryName: string;
        countryCode: string;
        flag: string;
        isActive?: boolean;
    }) {

        // Check duplicate locale
        const existing = await this.repo.findByLocaleCode(data.localeCode);
        if (existing) {
            throw new Error('Language with this localeCode already exists');
        }

        const language = await this.repo.create({
            ...data,
            isActive: data.isActive ?? true
        });

        // Return transformed response (same structure as GET API)
        return {
            locale: language.localeCode,
            language: language.languageName,
            country: language.countryName,
            displayName: `${language.languageName} (${language.countryName})`,
            countryCode: language.countryCode,
            flag: language.flag,
            id: language.id
        };
    }
}
