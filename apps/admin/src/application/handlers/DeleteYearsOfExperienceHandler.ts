import { YearsOfExperienceRepository } from '../../infrastructure/db/repositories/YearsOfExperienceRepository';

export class DeleteYearsOfExperienceHandler {
    constructor(private repo: YearsOfExperienceRepository) {}

    async execute(id: string) {
        const deleted = await this.repo.deleteById(id);
        
        if (!deleted) {
            throw new Error('Years of experience entry not found');
        }
        
        return true;
    }
}