import { SkillRepository } from '../../infrastructure/db/repositories/SkillRepository';

export class GetAllSkillsHandler {
    constructor(
        private readonly skillRepository: SkillRepository
    ) {}

    async execute(search?: string) {
        // If search term provided, filter skills
        if (search && search.trim() !== '') {
            return await this.skillRepository.findByName(search.trim());
        }
        // Otherwise return all skills
        return await this.skillRepository.findAll();
    }
}