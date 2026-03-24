import { SubjectRepository } from '../../infrastructure/db/repositories/SubjectRepository';

export class GetAllSubjectsHandler {
    constructor(private repo: SubjectRepository) {}

    async execute() {
        const subjects = await this.repo.findAll();
     return subjects.map((subject: any) => ({
        id: subject.id,
        name: subject.name
    }));
    }
}
