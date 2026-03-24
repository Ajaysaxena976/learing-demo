// src/application/handlers/GetPublicCountryCodesHandler.ts
import { CountryCodeRepository } from '../../infrastructure/db/repositories/CountryCodeRepository';

export class GetPublicCountryCodesHandler {
    constructor(private repo: CountryCodeRepository) {}

    async execute() {
        // Public API only shows active countries
        const countries = await this.repo.findAllActive();
        
        // Return formatted array for dropdown
        return countries.map((country: any) => ({
             id: country.id,  
            name: country.countryName,
            code: country.iso2,
            dialCode: country.dialCode,
            flag: country.flagEmoji,
            displayOrder: country.displayOrder
        }));
    }
}