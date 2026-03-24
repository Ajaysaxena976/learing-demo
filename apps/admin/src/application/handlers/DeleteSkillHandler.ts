import { SkillRepository } from '../../infrastructure/db/repositories/SkillRepository';

export class DeleteSkillHandler {
    constructor(private repo: SkillRepository) {}

    async execute(id: string) {
        const deleted = await this.repo.deleteById(id);
        
        if (!deleted) {
            throw new Error('Skill not found');
        }
        
        return true;
    }
}