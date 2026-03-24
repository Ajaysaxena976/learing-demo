import { YearsOfExperienceRepository } from '../../infrastructure/db/repositories/YearsOfExperienceRepository';

export class CreateYearsOfExperienceHandler {
    constructor(private repo: YearsOfExperienceRepository) {}

    async execute(name: string) {
        // Check if entry already exists
        const existing = await this.repo.findByName(name);
        
        if (existing) {
            throw new Error('Years of experience entry already exists');
        }

        // Create new entry
        const entry = await this.repo.create(name);
        
        return {
            id: entry.id,
            name: entry.name,
            createdAt: entry.createdAt
        };
    }
}