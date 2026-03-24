import { SubjectRepository } from '../../infrastructure/db/repositories/SubjectRepository';

export class DeleteSubjectHandler {
    constructor(private readonly repo: SubjectRepository) {}

    async execute(id: string) {

        const existing = await this.repo.findById(id);

        if (!existing) {
            throw new Error('Subject not found');
        }

        await this.repo.deleteById(id);
    }
}
    