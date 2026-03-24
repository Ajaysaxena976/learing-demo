// src/infrastructure/db/repositories/CountryCodeRepository.ts
import { BaseRepository } from './BaseRepository';

export class CountryCodeRepository extends BaseRepository {
    
    async findAllActive() {
        return this.prisma.countryCode.findMany({
            where: { isActive: true },
            orderBy: { displayOrder: 'asc' },
            select: {
                id: true,
                countryName: true,
                iso2: true,
                iso3: true,
                dialCode: true,
                flagEmoji: true,
                displayOrder: true
            }
        });
    }

    async findAll() {
        return this.prisma.countryCode.findMany({
            orderBy: { displayOrder: 'asc' },
            select: {
                id: true,
                countryName: true,
                iso2: true,
                iso3: true,
                dialCode: true,
                flagEmoji: true,
                displayOrder: true,
                isActive: true
            }
        });
    }

    async count() {
        return this.prisma.countryCode.count();
    }
}