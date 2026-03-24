import { AdminId } from '../../../../src/domain/value-objects/AdminId';

describe('AdminId Value Object', () => {
    it('should create a new AdminId with a random UUID', () => {
        const adminId = new AdminId();
        expect(adminId.value).toBeDefined();
        expect(typeof adminId.value).toBe('string');
        expect(adminId.value).toHaveLength(36); // UUID length
    });

    it('should create an AdminId with a specific value', () => {
        const uuid = '123e4567-e89b-12d3-a456-426614174000';
        const adminId = new AdminId(uuid);
        expect(adminId.value).toBe(uuid);
    });
});
