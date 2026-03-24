import { BaseRepository } from './BaseRepository';
import { OutboxRepository } from './OutboxRepository';
import { Admin } from '../../../domain/entities/Admin';
import { AdminId } from '../../../domain/value-objects/AdminId';
import { Role } from '../../../domain/entities/Role';

export class AdminRepository extends BaseRepository {
    constructor(private readonly outboxRepository: OutboxRepository) {
        super();
    }

    async findById(id: string): Promise<Admin | null> {
        const data = await this.prisma.admin.findUnique({
            where: { id },
            include: { role: { include: { permissions: { include: { permission: true } } } } }
        });
        return data ? this.mapToDomain(data) : null;
    }

    async findByEmail(email: string): Promise<Admin | null> {
        const data = await this.prisma.admin.findUnique({
            where: { email },
            include: { role: { include: { permissions: { include: { permission: true } } } } }
        });
        return data ? this.mapToDomain(data) : null;
    }

    async findByKey(key: string): Promise<Admin | null> {
        return this.findById(key);
    }

    async save(admin: Admin): Promise<void> {
        await this.executeInTransaction(async (tx) => {
            await tx.admin.upsert({
                where: { id: admin.id.value },
                update: {
                    email: admin.email,
                    roleId: admin.role.id,
                    updatedAt: new Date()
                },
                create: {
                    id: admin.id.value,
                    email: admin.email,
                    roleId: admin.role.id,
                    createdAt: admin.createdAt
                }
            });

            await this.outboxRepository.save({
                aggregateType: 'Admin',
                aggregateId: admin.id.value,
                eventType: 'AdminSaved',
                payload: this.mapToEvent(admin)
            }, tx);
        });
    }

    async delete(id: string): Promise<void> {
        await this.prisma.admin.delete({ where: { id } });
    }

    async saveOtp(id: string, code: string): Promise<void> {
        const expiresAt = new Date(Date.now() + 5 * 60 * 1000); // 5 mins
        await this.prisma.admin.update({
            where: { id },
            data: { otpCode: code, otpExpiresAt: expiresAt }
        });
    }

    async verifyOtpAndClear(id: string, code: string): Promise<boolean> {
        const admin = await this.prisma.admin.findUnique({ where: { id } });
        if (!admin || !admin.otpCode || !admin.otpExpiresAt) return false;

        if (admin.otpCode !== code) return false;
        if (new Date() > admin.otpExpiresAt) return false;

        // Clear OTP
        await this.prisma.admin.update({
            where: { id },
            data: { otpCode: null, otpExpiresAt: null }
        });
        return true;
    }

    private mapToDomain(data: any): Admin {
        // Map permissions from join table
        const permissions = data.role.permissions.map((p: any) => p.permission.slug);
        const role = new Role(data.role.id, data.role.name, permissions);
        return Admin.reconstitute(data.id, data.email, role, data.createdAt);
    }

    private mapToEvent(entity: Admin) {
        return {
            id: entity.id.value,
            email: entity.email,
            roleId: entity.role.id,
            roleName: entity.role.name,
            permissions: entity.role.permissions,
            occurredAt: new Date().toISOString()
        };
    }
}
