import { SubjectRepository } from '../../infrastructure/db/repositories/SubjectRepository';

export class AddSubjectHandler {
    constructor(private readonly repo: SubjectRepository) {}

    async execute(name: string) {

        if (!name || !name.trim()) {
            throw new Error('Subject name is required');
        }

        const existing = await this.repo.findByName(name.trim());

        if (existing) {
            throw new Error('Subject already exists');
        }

        return this.repo.create(name.trim());
    }
}
