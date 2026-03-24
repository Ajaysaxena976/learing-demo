import { EducationLevelRepository } from '../../infrastructure/db/repositories/EducationLevelRepository';

export class DeleteLastEducationHandler {
    constructor(private readonly repo: EducationLevelRepository) {}

    async execute(id: string) {

        const existing = await this.repo.findById(id);

        if (!existing) {
            throw new Error('Education level not found');
        }

        await this.repo.deleteById(id);
    }
}
