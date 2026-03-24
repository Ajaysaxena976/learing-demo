import { DocumentTypeRepository } from "../../infrastructure/db/repositories/DocumentTypeRepository";


export class CreateDocumentTypeHandler {
    constructor(private repo: DocumentTypeRepository) {}

    async execute(name: string) {
        // Check if already exists
        const existing = await this.repo.findByName(name);
        if (existing) {
            throw new Error('Document type already exists');
        }

        const documentType = await this.repo.create(name);
        return documentType;
    }
}