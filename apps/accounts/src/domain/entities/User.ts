import { UserId } from '../value-objects/UserId';
import { UserRules } from '../rules/UserRules';
import { UserRole } from '../constants/roles';

export class User {
    private constructor(
        public readonly id: UserId,
        public readonly email: string,
        public readonly name: string,
        public readonly password: string,
        public readonly role: UserRole | string,
        public readonly instituteId: string | undefined,
        public readonly assignedRoleId: string | undefined,
        // Profile Fields (in User Table)
        public readonly kycStatus: string | undefined,
        public readonly emailVerified: boolean,
        public readonly status: string,
        public readonly createdAt: Date,

    ) { }

    static create(
        email: string,
        name: string,
        password: string,
        role: UserRole | string,
        instituteId?: string,
        assignedRoleId?: string
    ): User {
        if (!UserRules.isEmailValid(email)) {
            throw new Error('Invalid email format');
        }
        // Default kycStatus to 'VERIFIED' for new users
        const kycStatus = 'VERIFIED';
        const status = 'ACTIVE';

        return new User(
            new UserId(),
            email,
            name,
            password,
            role,
            instituteId,
            assignedRoleId,
            kycStatus,
            false, // emailVerified
            status,
            new Date()
        );
    }
}
