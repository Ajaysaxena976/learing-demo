import { SkillRepository } from '../../infrastructure/db/repositories/SkillRepository';

    export class AddSkillHandler {
        constructor(private repo: SkillRepository) {}

        async execute(name: string) {
            // Check if already exists
            const existing = await this.repo.findByName(name);
            if (existing) {
                throw new Error('Skill already exists');
            }

            // Create skill
            return this.repo.create(name);
        }
    }