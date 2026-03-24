import { BaseRepository } from "./BaseRepository"

export class DocumentTypeRepository extends BaseRepository{

async findAll(){
    return this.prisma.documentType.findMany({
        orderBy:{
            createdAt: "desc"
        },
        select: {
id: true,
name: true,
createdAt: true
        }
    });
}
    
async findByName(name: string){
return this.prisma.documentType.findUnique({
    where:{name}
});
}

  // Count total document types
    async count() {
        return this.prisma.documentType.count();
    }

    async create(name: string){
        return this.prisma?.documentType.create({
            data:{
                name
            }
        });
    }


    async findById(id: string){
        return this.prisma.documentType.findUnique({
            where:{id}
        });
    }
     async deleteById(id: string) {
        try {
            await this.prisma.documentType.delete({
                where: { id }
            });
            return true;
        } catch {
            return false;
        }
    }

}
