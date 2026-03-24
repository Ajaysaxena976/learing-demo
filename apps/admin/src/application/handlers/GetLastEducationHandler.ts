import { EducationLevelRepository } from '../../infrastructure/db/repositories/EducationLevelRepository';

export class GetLastEducationHandler {
    constructor(private repo: EducationLevelRepository) {}

    async execute(includeInactive: boolean = false) {
        const levels = includeInactive 
            ? await this.repo.findAll()
            : await this.repo.findAllActive();
        // Return just array of strings like: ["10th Grade", "12th Grade", "Diploma", ...]
          return levels.map((level: any) => ({
            id: level.id,          // ← include id
            name: level.name
        }));

    }
}