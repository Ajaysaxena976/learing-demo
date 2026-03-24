import { Role } from '../../../../src/domain/entities/Role';

describe('Role Entity', () => {
    // Mock crypto.randomUUID since it might not be available in the test environment (JSDOM/Node < 19)
    // or we can just check if it's defined and has length.
    // For Node 18+ global.crypto should be available.

    beforeAll(() => {
        if (!global.crypto) {
            Object.defineProperty(global, 'crypto', {
                value: {
                    randomUUID: () => 'mock-uuid-1234'
                }
            });
        }
    });

    it('should create a Role with given name and permissions', () => {
        const role = Role.create('EDITOR', ['article.create', 'article.edit']);
        expect(role.name).toBe('EDITOR');
        expect(role.permissions).toEqual(['article.create', 'article.edit']);
        expect(role.id).toBeDefined();
    });

    it('should create a Role with default empty permissions', () => {
        const role = Role.create('VIEWER');
        expect(role.permissions).toEqual([]);
    });
});
