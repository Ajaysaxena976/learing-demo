import { DocumentTypeRepository } from "../../infrastructure/db/repositories/DocumentTypeRepository";


export class DeleteDocumentTypeHandler {
    constructor(private repo: DocumentTypeRepository) {}

    async execute(id: string) {
        const existing = await this.repo.findById(id);
        if (!existing) {
            throw new Error('Document type not found');
        }

        const deleted = await this.repo.deleteById(id);
        return deleted;
    }
}