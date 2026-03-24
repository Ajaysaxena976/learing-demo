import { BaseRepository } from './BaseRepository';
import { NominationStatus } from '../prisma/generated';

export class ValidatorNominationRepository extends BaseRepository {
    async findAll(params: {
        status?: NominationStatus,
        country?: string,
        skip?: number,
        take?: number
    } = {}) {
        const { status, country, skip = 0, take = 50 } = params;

        const where: any = {};
        if (status) where.status = status;
        if (country) where.country = { contains: country, mode: 'insensitive' };

        const [items, total] = await Promise.all([
            this.prisma.validatorNomination.findMany({
                where,
                orderBy: { createdAt: 'desc' },
                skip,
                take
            }),
            this.prisma.validatorNomination.count({ where })
        ]);

        return { items, total, skip, take };
    }

    async findById(id: string) {
        return this.prisma.validatorNomination.findUnique({
            where: { id }
        });
    }

    async findByEmail(email: string) {
        return this.prisma.validatorNomination.findUnique({
            where: { email }
        });
    }

    async updateStatus(id: string, status: NominationStatus, adminRemarks?: string, tx?: any, validatorId?: string) {
        const client = tx || this.prisma;
        return client.validatorNomination.update({
            where: { id },
            data: {
                status,
                adminRemarks,
                validatorId,
                updatedAt: new Date()
            }
        });
    }

    async upsert(data: any) {
        return this.prisma.validatorNomination.upsert({
            where: { email: data.email },
            update: {
                firstName: data.firstName,
                lastName: data.lastName,
                mobileNumber: data.mobileNumber,
                country: data.country,
                nominationDetails: data.nominationDetails,
                status: data.status,
                updatedAt: new Date()
            },
            create: {
                id: data.id || data.nominationId || undefined,
                email: data.email,
                firstName: data.firstName,
                lastName: data.lastName,
                mobileNumber: data.mobileNumber,
                country: data.country,
                nominationDetails: data.nominationDetails,
                status: data.status || 'SUBMITTED'
            }
        });
    }
}
