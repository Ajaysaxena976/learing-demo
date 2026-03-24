import { DocumentTypeRepository } from "../../infrastructure/db/repositories/DocumentTypeRepository";

export class GetAllDocumentTypesHandler {
 constructor(private repo: DocumentTypeRepository) {}
 
//  async execute(){
//     const documentTypes = await this.repo.findAll();
//     return documentTypes.map(doc => doc.name);
//  }
async execute() {
    const documentTypes = await this.repo.findAll();

    return documentTypes.map(doc => ({
      id: doc.id,
      name: doc.name
    }));
  }

}