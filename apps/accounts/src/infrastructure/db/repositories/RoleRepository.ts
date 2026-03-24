import { BaseRepository } from './BaseRepository';

export class RoleRepository extends BaseRepository {
    constructor() {
        super();
    }

    async save(role: { instituteId: string, name: string, permissions: string[], description?: string }) {
        return this.prisma.instituteRole.create({
            data: {
                instituteId: role.instituteId,
                name: role.name,
                permissions: role.permissions, // Prisma handles JSON conversion automatically or we pass generic object/array
                description: role.description
            }
        });
    }

    async findByInstitute(instituteId: string) {
        return this.prisma.instituteRole.findMany({
            where: { instituteId }
        });
    }

    async findById(id: string) {
        return this.prisma.instituteRole.findUnique({
            where: { id }
        });
    }

    async update(id: string, data: { name?: string, permissions?: string[], description?: string }) {
        return this.prisma.instituteRole.update({
            where: { id },
            data: {
                ...data
            }
        });
    }
}
