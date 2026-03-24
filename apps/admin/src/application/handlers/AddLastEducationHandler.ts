import { EducationLevelRepository } from '../../infrastructure/db/repositories/EducationLevelRepository';

export class AddLastEducationHandler {
    constructor(private readonly repo: EducationLevelRepository) {}

    async execute(name: string) {

        if (!name || !name.trim()) {
            throw new Error('Name is required');
        }

        const existing = await this.repo.findByName(name.trim());

        if (existing) {
            throw new Error('Education level already exists');
        }

        return await this.repo.create(name.trim());
    }
}
