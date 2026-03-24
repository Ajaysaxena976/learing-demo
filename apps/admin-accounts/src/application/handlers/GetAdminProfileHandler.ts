import { AdminRepository } from '../../infrastructure/db/repositories/AdminRepository';

export class GetAdminProfileHandler {
    constructor(private readonly repository: AdminRepository) { }

    async execute(email: string): Promise<any> {
        const admin = await this.repository.findByEmail(email);
        if (!admin) {
            throw new Error('Admin not found');
        }

        return {
            id: admin.id.value,
            email: admin.email,
            role: admin.role,
            createdAt: admin.createdAt
        };
    }
}
