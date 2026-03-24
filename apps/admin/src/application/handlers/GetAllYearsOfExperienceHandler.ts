import { YearsOfExperienceRepository } from '../../infrastructure/db/repositories/YearsOfExperienceRepository';

export class GetAllYearsOfExperienceHandler {
    constructor(private repo: YearsOfExperienceRepository) {}

    async execute() {
        const yearsOfExperience = await this.repo.findAll();
        
        return yearsOfExperience.map(item => ({
            id: item.id,
            name: item.name,
            createdAt: item.createdAt
        }));
    }
}