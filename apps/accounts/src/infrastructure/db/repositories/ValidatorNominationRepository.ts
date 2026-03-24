import { BaseRepository } from './BaseRepository';

export class ValidatorNominationRepository extends BaseRepository {
    async findById(id: string): Promise<any | null> {
        return this.prisma.validatorNomination.findUnique({
            where: { id }
        });
    }

    async findByEmail(email: string): Promise<any | null> {
        return this.prisma.validatorNomination.findUnique({
            where: { email }
        });
    }

    async create(data: any): Promise<any> {
        return this.prisma.validatorNomination.create({
            data
        });
    }

    async updateStatus(id: string, status: 'SUBMITTED' | 'UNDER_REVIEW' | 'APPROVED' | 'REJECTED', remarks?: string, validatorId?: string): Promise<any> {
        return this.prisma.validatorNomination.update({
            where: { id },
            data: {
                status: status as any,
                adminRemarks: remarks,
                validatorId
            }
        });
    }

    async findAll(take: number = 10, skip: number = 0): Promise<any[]> {
        return this.prisma.validatorNomination.findMany({
            take,
            skip,
            orderBy: { createdAt: 'desc' }
        });
    }
}
