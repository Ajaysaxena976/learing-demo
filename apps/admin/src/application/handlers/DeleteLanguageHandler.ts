import { LanguageRepository } from "../../infrastructure/db/repositories/LanguageRepository";

export class DeleteLanguageHandler {
   constructor(private readonly repo: LanguageRepository) {}

    async execute(id: string) {

        const existing = await this.repo.findById(id);
        if (!existing) {
            throw new Error('Language not found');
        }

        await this.repo.deleteById(id);

        return null;
    }
}
