import { Admin } from '../../../../src/domain/entities/Admin';
import { Role } from '../../../../src/domain/entities/Role';

describe('Admin Entity', () => {
    let mockRole: Role;

    beforeEach(() => {
        mockRole = new Role('role-id-1', 'SUPER_ADMIN', []);
    });

    it('should create a new Admin', () => {
        const admin = Admin.create('admin@magnum.com', mockRole);
        expect(admin.id).toBeDefined();
        expect(admin.email).toBe('admin@magnum.com');
        expect(admin.role).toBe(mockRole);
        expect(admin.createdAt).toBeInstanceOf(Date);
    });

    it('should reconstitute an existing Admin', () => {
        const id = 'existing-id';
        const email = 'old@magnum.com';
        const date = new Date('2023-01-01');

        const admin = Admin.reconstitute(id, email, mockRole, date);
        expect(admin.id.value).toBe(id);
        expect(admin.email).toBe(email);
        expect(admin.role).toBe(mockRole);
        expect(admin.createdAt).toEqual(date);
    });

    it('should update role immutably', () => {
        const admin = Admin.create('admin@magnum.com', mockRole);
        const newRole = new Role('role-id-2', 'EDITOR', []);

        const updatedAdmin = admin.updateRole(newRole);

        expect(updatedAdmin).not.toBe(admin); // Immutable update
        expect(updatedAdmin.role).toBe(newRole);
        expect(updatedAdmin.id.value).toBe(admin.id.value); // ID should persist
        expect(updatedAdmin.email).toBe(admin.email);
    });
});
