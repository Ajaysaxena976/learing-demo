import { AdminId } from '../value-objects/AdminId';
import { Role } from './Role';

export class Admin {
    private constructor(
        public readonly id: AdminId,
        public readonly email: string,
        public readonly role: Role,
        public readonly createdAt: Date
    ) { }

    static create(email: string, role: Role): Admin {
        return new Admin(new AdminId(), email, role, new Date());
    }

    static reconstitute(id: string, email: string, role: Role, createdAt: Date): Admin {
        return new Admin(new AdminId(id), email, role, createdAt);
    }

    // Role updates now happen by assigning a new Role entity
    updateRole(newRole: Role): Admin {
        return new Admin(this.id, this.email, newRole, this.createdAt);
    }
}
